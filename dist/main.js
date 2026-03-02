"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = require("dotenv-flow");
dotenv.config();
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filter/http-exception.filter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableShutdownHooks();
    app.useGlobalFilters(new http_exception_filter_1.AllExceptionsFilter());
    const port = process.env.PORT || 4002;
    await app.listen(port);
    console.log(`Server running at http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map