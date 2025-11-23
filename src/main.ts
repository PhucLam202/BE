import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Request, Response } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3000;
  const deployedUrl = process.env.DEPLOYED_URL;

  // Enable CORS
  app.enableCors();

  // Configure Swagger
  const config = new DocumentBuilder()
    .setTitle('NestJS Prisma MongoDB API')
    .setDescription('Simple user management API for BetterAuth frontend')
    .setVersion('1.0')
    .addServer(`http://localhost:${port}`, 'Local development server')
    .addServer(
      deployedUrl || 'http://localhost:3000',
      'Staging/Production server',
    )
    .addTag('users')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Export OpenAPI JSON for documentation generation
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/openapi.json', (req: Request, res: Response) => {
    res.json(document);
  });

  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger docs available at: http://localhost:${port}/api`);
}
bootstrap();
