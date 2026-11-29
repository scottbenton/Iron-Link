import { UserDTO, UserRepository } from "repositories/user.repository";

export interface IUser {
  id: string;
  displayName: string | null;
}

export class UserService {
  public static async getUser(userId: string): Promise<IUser> {
    const userDTO = await UserRepository.getUser(userId);
    return this.convertUserDTOToUser(userDTO);
  }

  public static setUserName(
    userId: string,
    displayName: string,
  ): Promise<string | null> {
    return UserRepository.updateUser(userId, { display_name: displayName });
  }

  // The app version this person last saw release notes for, or null for an
  // account that has never recorded one.
  public static getLastSeenVersion(userId: string): Promise<string | null> {
    return UserRepository.getLastSeenVersion(userId);
  }

  public static setLastSeenVersion(
    userId: string,
    version: string,
  ): Promise<void> {
    return UserRepository.updateLastSeenVersion(userId, version);
  }

  private static convertUserDTOToUser(userDTO: UserDTO): IUser {
    return {
      id: userDTO.id,
      displayName: userDTO.display_name,
    };
  }
}
