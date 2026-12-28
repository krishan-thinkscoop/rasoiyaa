import mongoose from 'mongoose';
import { createApp } from './app.js';
import { config } from './config.js';
import { seedDatabase } from './seed.js';

await mongoose.connect(config.mongoUri);
await seedDatabase();
const server=createApp().listen(config.port,()=>console.log(`Ghar ke Swaad API listening on http://localhost:${config.port}`));
const shutdown=async()=>{server.close();await mongoose.disconnect();process.exit(0);};
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
