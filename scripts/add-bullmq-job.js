/**
 * Script to add a job to the BullMQ queue for GraphProjectionWorker
 */

import { Queue } from 'bullmq';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';

// Load environment variables
dotenv.config();

async function addJob() {
  console.log('[AddJob] Adding job to BullMQ queue...');
  
  try {
    // Initialize BullMQ queue
    const redisConnection = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
    };

    const queue = new Queue('card-and-graph-queue', { connection: redisConnection });
    
    // Accept job data from command line
    const jobDataArg = process.argv[2];
    if (!jobDataArg) {
      throw new Error('No job data provided. Usage: node add-bullmq-job.js <jobDataJSON|filePath>');
    }
    
    let jobData;
    try {
      // Check if it's a file path (ends with .json) or JSON string
      if (jobDataArg.endsWith('.json')) {
        console.log(`[AddJob] Reading job data from file: ${jobDataArg}`);
        const fileContent = readFileSync(jobDataArg, 'utf8');
        jobData = JSON.parse(fileContent);
      } else {
        // Parse as JSON string
        jobData = JSON.parse(jobDataArg);
      }
    } catch (e) {
      throw new Error('Invalid JSON for job data: ' + e.message);
    }
    
    // Add a job to trigger projection generation
    const job = await queue.add(jobData.type || 'new_entities_created', jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000
      }
    });
    
    console.log(`[AddJob] ✅ Job added successfully with ID: ${job.id}`);
    console.log(`[AddJob] Job type: ${jobData.type}`);
    console.log(`[AddJob] Job data:`, JSON.stringify(jobData, null, 2));
    
    // Close the queue
    await queue.close();
    
  } catch (error) {
    console.error('[AddJob] ❌ Error adding job:', error);
    throw error;
  }
}

// Run the script
addJob().catch(console.error);