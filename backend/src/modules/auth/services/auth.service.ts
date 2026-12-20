import { ROLES } from "../../../common/enums/roles.enum";
import { getSupabaseAnon, getSupabaseService } from "../../../lib/supabase";
import { AppError } from "../../../utils/response/error.response";
import type {
  ForgotPasswordBody,
  LoginBody,
  RegisterBody,
} from "../schema/auth.validation";
import {
  loadProfileOrThrow,
  toPublicUser,
  type PublicUser,
} from "./profile.helper";

export type AuthLoginResult = {
  accessToken: string;
  user: PublicUser;
};

/**
 * Auth business rules. HTTP stays in auth.routes.ts; Supabase calls live here.
 */
class AuthService {
  /**
   * Creates an Auth user (service role) and an employee profile.
   */
  register = async (body: RegisterBody): Promise<AuthLoginResult> => {
    const service = getSupabaseService();

    const { data, error } = await service.auth.admin.createUser({
      email: body.email,
      password: body.password,
      email_confirm: true,
      user_metadata: { name: body.name },
    });

    if (error || !data.user) {
      const duplicate =
        error?.message.toLowerCase().includes("already") ||
        error?.message.toLowerCase().includes("registered");

      if (duplicate) {
        throw new AppError(409, "Conflict", "An account with this email already exists");
      }

      throw new AppError(
        400,
        "Bad Request",
        error?.message ?? "Could not register user",
      );
    }

    const { error: profileError } = await service.from("profiles").upsert(
      {
        id: data.user.id,
        name: body.name,
        role: ROLES.EMPLOYEE,
        weekly_target_hours: 40,
      },
      { onConflict: "id" },
    );

    if (profileError) {
      throw new AppError(500, "Internal Server Error", profileError.message);
    }

    // Issue a session the same way login does so the client gets a JWT immediately
    return this.login({ email: body.email, password: body.password });
  };

  /**
   * Verifies email/password with Supabase Auth and returns the access JWT + profile.
   */
  login = async (body: LoginBody): Promise<AuthLoginResult> => {
    const anon = getSupabaseAnon();
    const service = getSupabaseService();

    const { data, error } = await anon.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (error || !data.session || !data.user) {
      throw new AppError(401, "Unauthorized", "Invalid email or password");
    }

    const profile = await loadProfileOrThrow(service, data.user.id);
    const email = data.user.email ?? body.email;

    return {
      accessToken: data.session.access_token,
      user: toPublicUser(profile, email),
    };
  };

  /**
   * Triggers Supabase password-reset email.
   * Always returns the same message so we do not leak whether the email exists.
   */
  forgotPassword = async (
    body: ForgotPasswordBody,
  ): Promise<{ message: string }> => {
    const anon = getSupabaseAnon();
    const redirectTo = process.env.PASSWORD_RESET_REDIRECT_URL;

    const { error } = await anon.auth.resetPasswordForEmail(body.email, {
      redirectTo: redirectTo || undefined,
    });

    if (error) {
      const rateLimited =
        error.status === 429 ||
        error.code === "over_email_send_rate_limit" ||
        error.message.toLowerCase().includes("rate limit");

      const notAuthorized = error.message
        .toLowerCase()
        .includes("not authorized");

      if (rateLimited) {
        throw new AppError(
          429,
          "Too Many Requests",
          "Too many reset emails. Wait a few minutes and try again.",
        );
      }

      if (notAuthorized) {
        throw new AppError(
          502,
          "Bad Gateway",
          "Supabase will not send mail to this address until custom SMTP is configured.",
        );
      }

      throw new AppError(
        502,
        "Bad Gateway",
        "Could not send reset email. Try again later.",
      );
    }

    return {
      message:
        "If an account exists for that email, password reset instructions have been sent.",
    };
  };

  /**
   * Returns the authenticated user's public profile (caller must run authMiddleware first).
   */
  me = async (authUser: {
    id: string;
    email: string;
  }): Promise<PublicUser> => {
    const service = getSupabaseService();
    const profile = await loadProfileOrThrow(service, authUser.id);
    return toPublicUser(profile, authUser.email);
  };

  /**
   * Admin employee picker. Returns id + name only; emails stay off this list.
   */
  listEmployees = async (): Promise<{ id: string; name: string }[]> => {
    const service = getSupabaseService();
    const { data, error } = await service
      .from("profiles")
      .select("id, name")
      .eq("role", ROLES.EMPLOYEE)
      .order("name", { ascending: true });

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return (data ?? []) as { id: string; name: string }[];
  };
}

export default new AuthService();
