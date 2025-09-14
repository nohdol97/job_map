import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export class PasswordManager {
  /**
   * 비밀번호 해싱
   */
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * 비밀번호 검증
   */
  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * 비밀번호 강도 검증
   */
  static validatePasswordStrength(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('비밀번호는 최소 8자 이상이어야 합니다.');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('비밀번호는 최소 하나의 대문자를 포함해야 합니다.');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('비밀번호는 최소 하나의 소문자를 포함해야 합니다.');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('비밀번호는 최소 하나의 숫자를 포함해야 합니다.');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('비밀번호는 최소 하나의 특수문자를 포함해야 합니다.');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * 임시 비밀번호 생성
   */
  static generateTemporaryPassword(length: number = 12): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';

    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    return password;
  }
}

export default PasswordManager;