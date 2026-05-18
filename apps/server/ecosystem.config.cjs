// module.exports = {
//   apps: [
//     {
//       name: "Express Server",
//       script: "./src/index.js",
//       instances: 2,
//       exec_mode: "cluster",
//       watch: false,
//       env: {
//         PORT: 5000,
//       },
//       max_memory_restart: "350M",
//     },
//   ],
// };

module.exports = {
  apps: [
    {
      name: "sky-greeter-server",
      script: "./src/index.js",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      max_memory_restart: "300M",
      node_args: "--max-old-space-size=4096",
      env_file: ".env",
    },
  ],
};
