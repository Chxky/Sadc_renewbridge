import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// This is a stub for the Eskom Se Push API integration.
// Documentation: https://documenter.getpostman.com/view/1296288/UzQuNk3E
export const syncEskomSchedules = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (context) => {
    console.log('Fetching latest schedules from Eskom Se Push API...');
    
    // TODO: Replace with actual HTTP call to Eskom API
    // const response = await axios.get('https://developer.sepush.co.za/business/2.0/area', { headers: { token: 'API_KEY' } });
    
    const mockData = [
      {
        utility: 'Eskom (South Africa)',
        areaCode: 'Johannesburg-CBD',
        startTime: '10:00',
        endTime: '12:30',
        stage: 4,
      },
      {
        utility: 'Eskom (South Africa)',
        areaCode: 'Cape-Town-CBD',
        startTime: '14:00',
        endTime: '16:30',
        stage: 2,
      }
    ];

    const db = admin.firestore();
    const batch = db.batch();

    for (const schedule of mockData) {
      const ref = db.collection('loadsheddingSchedules').doc();
      batch.set(ref, {
        ...schedule,
        date: admin.firestore.Timestamp.now(),
        source: 'api_eskom',
        lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();
    console.log('Eskom schedules synced successfully.');
    return null;
  });
