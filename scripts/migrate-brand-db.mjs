import 'dotenv/config';
import { MongoClient } from 'mongodb';

const sourceUri = process.env.MONGODB_URI;
if (!sourceUri) throw new Error('MONGODB_URI is required');

const targetUrl = new URL(sourceUri);
targetUrl.pathname = '/ghar-ke-swaad';
const targetUri = targetUrl.toString();
if (targetUri === sourceUri) {
  console.log('Database already uses ghar-ke-swaad. Nothing to migrate.');
  process.exit(0);
}

const sourceClient = new MongoClient(sourceUri);
const targetClient = new MongoClient(targetUri);

try {
  await Promise.all([sourceClient.connect(), targetClient.connect()]);
  const source = sourceClient.db();
  const target = targetClient.db();
  const collections = await source.listCollections({}, { nameOnly: true }).toArray();

  for (const { name } of collections) {
    if (name.startsWith('system.')) continue;
    const sourceCollection = source.collection(name);
    const targetCollection = target.collection(name);
    const documents = await sourceCollection.find({}).toArray();
    await targetCollection.deleteMany({});
    if (documents.length) await targetCollection.insertMany(documents, { ordered: false });

    const indexes = await sourceCollection.indexes();
    for (const index of indexes) {
      if (index.name === '_id_') continue;
      const { key, name: indexName, unique, sparse, expireAfterSeconds, partialFilterExpression } = index;
      await targetCollection.createIndex(key, {
        name: indexName,
        ...(unique ? { unique } : {}),
        ...(sparse ? { sparse } : {}),
        ...(expireAfterSeconds !== undefined ? { expireAfterSeconds } : {}),
        ...(partialFilterExpression ? { partialFilterExpression } : {}),
      });
    }
    console.log(`${name}: ${documents.length} documents`);
  }

  await target.collection('users').updateMany(
    { email: { $regex: '@gharkaswaad\\.(in|local)$', $options: 'i' } },
    [{ $set: { email: { $replaceAll: { input: '$email', find: 'gharkaswaad', replacement: 'gharkeswaad' } } } }],
  );
  await target.collection('users').updateMany(
    { name: { $regex: 'Ghar ka Swaad', $options: 'i' } },
    [{ $set: { name: { $replaceAll: { input: '$name', find: 'Ghar ka Swaad', replacement: 'Ghar ke Swaad' } } } }],
  );
  await target.collection('storesettings').updateMany({}, { $set: { supportEmail: 'hello@gharkeswaad.in' } });

  console.log(`Migration complete: ${source.databaseName} -> ${target.databaseName}`);
} finally {
  await Promise.allSettled([sourceClient.close(), targetClient.close()]);
}
