// Lightweight console logging to complement Playwright's own HTML/trace
// reporting with quick-scan output during test runs.
export class Logger {
  static info(message: string): void {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`);
  }

  static step(message: string): void {
    console.log(`[STEP] ${new Date().toISOString()} - ${message}`);
  }
}
