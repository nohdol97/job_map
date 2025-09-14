import fs from 'fs';
import path from 'path';
import { env } from '../config/environment';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

class Logger {
  private logFilePath: string;

  constructor() {
    this.logFilePath = path.join(env.LOG_FILE_PATH, `app-${new Date().toISOString().split('T')[0]}.log`);
    this.ensureLogDirectory();
  }

  private ensureLogDirectory() {
    const dir = path.dirname(this.logFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private formatMessage(level: LogLevel, message: string, meta?: any): string {
    const timestamp = new Date().toISOString();
    const metaString = meta ? JSON.stringify(meta) : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message} ${metaString}\n`;
  }

  private writeToFile(message: string) {
    fs.appendFileSync(this.logFilePath, message);
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(env.LOG_LEVEL as LogLevel);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= currentLevelIndex;
  }

  info(message: string, meta?: any) {
    if (this.shouldLog('info')) {
      const formatted = this.formatMessage('info', message, meta);
      console.log(formatted);
      this.writeToFile(formatted);
    }
  }

  warn(message: string, meta?: any) {
    if (this.shouldLog('warn')) {
      const formatted = this.formatMessage('warn', message, meta);
      console.warn(formatted);
      this.writeToFile(formatted);
    }
  }

  error(message: string, meta?: any) {
    if (this.shouldLog('error')) {
      const formatted = this.formatMessage('error', message, meta);
      console.error(formatted);
      this.writeToFile(formatted);
    }
  }

  debug(message: string, meta?: any) {
    if (this.shouldLog('debug')) {
      const formatted = this.formatMessage('debug', message, meta);
      console.debug(formatted);
      this.writeToFile(formatted);
    }
  }
}

export const logger = new Logger();