const Redis = require('ioredis');
const fs = require('fs');
const path = require('path');

// Read the test notification data
const testNotificationPath = path.join(__dirname, 'test-notification.json');
const testNotification = JSON.parse(fs.readFileSync(testNotificationPath, 'utf8'));

// Create Redis client
const redis = new Redis({
  host: 'localhost',
  port: 6379,
  db: 0
});

async function triggerTestNotification() {
  try {
    console.log('🔔 Triggering test notification...');
    console.log('📄 Notification data:', JSON.stringify(testNotification, null, 2));
    
    // Format as SSEMessage (matching the NotificationWorker format)
    const sseMessage = {
      userId: testNotification.userId,
      event: 'notification',
      data: JSON.stringify({
        type: testNotification.type,
        display_data: {
          title: testNotification.title,
          description: testNotification.description
        },
        metadata: {
          starId: testNotification.starId,
          starType: testNotification.starType
        }
      })
    };
    
    // Publish to the same Redis channel that NotificationWorker uses
    const channel = 'sse_notifications_channel';
    await redis.publish(channel, JSON.stringify(sseMessage));
    
    console.log('✅ Test notification published to Redis channel:', channel);
    console.log('🎯 SSE Message:', JSON.stringify(sseMessage, null, 2));
    console.log('');
    console.log('👀 Check your frontend at http://localhost:3000 for the notification popup!');
    console.log('📱 The notification should appear in the top-right corner as a toast.');
    
  } catch (error) {
    console.error('❌ Error triggering test notification:', error);
  } finally {
    await redis.disconnect();
    process.exit(0);
  }
}

// Run the test
triggerTestNotification();