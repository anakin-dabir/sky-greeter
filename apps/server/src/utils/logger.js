const RESET = "\x1b[0m";
const BLUE = "\x1b[34m";
const WHITE = "\x1b[37m";
const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const GRAY = "\x1b[2m\x1b[37m";

const formatTime = () => {
  const d = new Date();
  const pad = n => (n < 10 ? "0" + n : n);

  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  return `${date} ${time}`;
};

const buildInfo = (time, msg, data) => {
  let out = `${BLUE}[${time}]${RESET} ${WHITE}${msg}${RESET}`;

  if (data && Object.keys(data).length > 0) {
    out += ` ${YELLOW}→ ${JSON.stringify(data)}${RESET}`;
  }

  return out + "\n";
};

const buildError = (time, msg, err, data) => {
  let out = `${BLUE}[${time}]${RESET} ${RED}${msg}${RESET}`;

  if (data && Object.keys(data).length > 0) {
    out += ` ${YELLOW}→ ${JSON.stringify(data)}${RESET}`;
  }

  out += "\n";

  if (err) {
    out += `    ${RED}${err.message}${RESET}\n`;

    if (err.stack) {
      out += err.stack
        .split("\n")
        .slice(1)
        .map(l => `        ${GRAY}${l}${RESET}`)
        .join("\n");
      out += "\n";
    }
  }

  return out;
};

export const logger = {
  log(msg, data = null) {
    const time = formatTime();
    process.stdout.write(buildInfo(time, msg, data));
  },

  error(errOrMsg, err, data = null) {
    const time = formatTime();

    if (errOrMsg instanceof Error) {
      process.stdout.write(buildError(time, errOrMsg.message, errOrMsg, data));
      return;
    }

    if (errOrMsg && typeof errOrMsg === "object") {
      const msg = errOrMsg.message || errOrMsg.error || errOrMsg.response?.data?.message || "Unknown error";
      const stack = errOrMsg.stack || errOrMsg.response?.data?.stack || "";
      const fakeError = { message: msg, stack };
      process.stdout.write(buildError(time, msg, fakeError, data));
      return;
    }

    process.stdout.write(buildError(time, errOrMsg, err, data));
  },
};
