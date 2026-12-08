import { defineComputeConfig } from "@prisma/compute-sdk/config";

export default defineComputeConfig({
  app: {
    name: "api",
    framework: "nestjs",
    httpPort: 3000,
    env: ".env",
  },
});
