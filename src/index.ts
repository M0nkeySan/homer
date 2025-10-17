(async () => {
  if (
    process.env.DATADOG_ENABLED === 'true' &&
    process.env.NODE_ENV === 'production'
  ) {
    try {
      const tracer = await import('dd-trace');
      tracer.default.init({
        logInjection: true,
      });

      console.log('Datadog tracing successfully initialized.');
    } catch (error: any) {
      if (error.code === 'MODULE_NOT_FOUND') {
        console.error(
          'DATADOG_ENABLED is true, but the "dd-trace" package is not installed.',
          'Please run "yarn add dd-trace" to enable Datadog tracing.',
        );
      } else {
        console.error('Failed to initialize Datadog tracer:', error);
      }
      process.exit(1);
    }
  }
})();

import path from 'node:path';
import dotenv from 'dotenv';
import 'source-map-support/register';
import * as tsconfigPaths from 'tsconfig-paths';
import { compilerOptions } from '../tsconfig.json';

tsconfigPaths.register({
  baseUrl: compilerOptions.outDir,
  paths: compilerOptions.paths,
});

if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.join(process.cwd(), '.env.development') });
  dotenv.config();
}

Promise.all([import('@/core/services/logger'), import('./start')]).then(
  async ([{ logger }, { start }]) => {
    function errorHandler(error: unknown) {
      logger.error(error);
    }

    process.on('uncaughtException', errorHandler);
    process.on('unhandledRejection', errorHandler);
    try {
      await start();
    } catch (error) {
      logger.error(error);
      process.exit(1);
    }
  },
);
