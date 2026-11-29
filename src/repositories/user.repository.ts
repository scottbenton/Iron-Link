import { Tables, TablesUpdate } from "types/supabase-generated.type";

import { supabase } from "lib/supabase.lib";

import {
  ErrorNoun,
  ErrorVerb,
  getRepositoryError,
} from "./errors/RepositoryErrors";

export type UserDTO = Omit<
  Tables<"users">,
  "created_at" | "accessibility_settings" | "color_scheme" | "last_seen_version"
>;
type UpdateUserDTO = TablesUpdate<"users">;

export class UserRepository {
  private static users = () => supabase.from("users");

  public static async getUser(userId: string): Promise<UserDTO> {
    return new Promise<UserDTO>((resolve, reject) => {
      this.users()
        .select("id, display_name")
        .eq("id", userId)
        .single()
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Read,
                ErrorNoun.User,
                false,
                response.status,
              ),
            );
          } else {
            resolve(response.data);
          }
        });
    });
  }

  public static async updateUser(
    uid: string,
    user: UpdateUserDTO,
  ): Promise<string | null> {
    return new Promise((resolve, reject) => {
      this.users()
        .update(user)
        .eq("id", uid)
        .select()
        .single()
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Update,
                ErrorNoun.User,
                false,
                response.status,
              ),
            );
          } else {
            resolve(response.data.display_name);
          }
        });
    });
  }

  public static async getLastSeenVersion(
    userId: string,
  ): Promise<string | null> {
    return new Promise((resolve, reject) => {
      this.users()
        .select("last_seen_version")
        .eq("id", userId)
        .single()
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Read,
                ErrorNoun.User,
                false,
                response.status,
              ),
            );
          } else {
            resolve(response.data.last_seen_version);
          }
        });
    });
  }

  public static async updateLastSeenVersion(
    userId: string,
    version: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      this.users()
        .update({ last_seen_version: version })
        .eq("id", userId)
        .then((response) => {
          if (response.error) {
            console.error(response.error);
            reject(
              getRepositoryError(
                response.error,
                ErrorVerb.Update,
                ErrorNoun.User,
                false,
                response.status,
              ),
            );
          } else {
            resolve();
          }
        });
    });
  }
}
