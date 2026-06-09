// Initializes Firebase if FIREBASE_CONFIG is present (copy firebase-config.example.js -> firebase-config.js)
window.FIREBASE_ENABLED = false;
try {
  if (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey) {
    // firebase compat scripts must be loaded before this file
    firebase.initializeApp(FIREBASE_CONFIG);
    window.fbApp = firebase;
    window.db = firebase.firestore();
    window.storage = firebase.storage();
    window.auth = firebase.auth();
    window.FIREBASE_ENABLED = true;

    // simple helper API
    window.fb = {
      async register(email, password, full_name) {
        const res = await auth.createUserWithEmailAndPassword(email, password);
        const user = res.user;
        const role = (email === 'fortter') ? 'admin' : 'user';
        await db.collection('users').doc(user.uid).set({ email, full_name: full_name || '', avatar_url: '', role, status: 'мирный' });
        return { id: user.uid, email, role, full_name: full_name || '', avatar_url: '' };
      },
      async login(email, password) {
        const res = await auth.signInWithEmailAndPassword(email, password);
        const user = res.user;
        const doc = await db.collection('users').doc(user.uid).get();
        const data = doc.exists ? doc.data() : { email, full_name: '', avatar_url: '', role: (email === 'fortter' ? 'admin' : 'user') };
        return { id: user.uid, email: user.email, token: await user.getIdToken(), ...data };
      },
      async logout() { await auth.signOut(); },
      async getCurrentUser() {
        const user = auth.currentUser;
        if (!user) return null;
        const doc = await db.collection('users').doc(user.uid).get();
        const data = doc.exists ? doc.data() : {};
        return { id: user.uid, email: user.email, token: await user.getIdToken(), full_name: data.full_name || '', avatar_url: data.avatar_url || '', role: data.role || (user.email === 'fortter' ? 'admin' : 'user'), status: data.status || 'мирный' };
      },
      async updateProfile(uid, updates) {
        await db.collection('users').doc(uid).set(updates, { merge: true });
        const doc = await db.collection('users').doc(uid).get();
        return { id: uid, ...doc.data() };
      },
      async uploadImage(file, pathPrefix) {
        const id = Date.now() + '-' + (file.name || 'img');
        const ref = storage.ref().child((pathPrefix || 'uploads') + '/' + id);
        await ref.put(file);
        return await ref.getDownloadURL();
      },
      // products
      async createProduct(obj) {
        const docRef = await db.collection('products').add({ ...obj, created_at: firebase.firestore.FieldValue.serverTimestamp() });
        const doc = await docRef.get();
        return { id: doc.id, ...doc.data() };
      },
      async listProducts() {
        const snap = await db.collection('products').orderBy('created_at', 'desc').get();
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
      },
      async getProduct(id) { const d = await db.collection('products').doc(id).get(); return d.exists ? { id: d.id, ...d.data() } : null; },
      async updateProduct(id, obj) { await db.collection('products').doc(id).set(obj, { merge: true }); const d = await db.collection('products').doc(id).get(); return { id: d.id, ...d.data() }; },
      async deleteProduct(id) { await db.collection('products').doc(id).delete(); return { status: 'deleted' }; },
      // chat
      async sendMessage(senderId, recipientId, text) {
        const docRef = await db.collection('messages').add({ sender_id: senderId, recipient_id: recipientId, text, created_at: firebase.firestore.FieldValue.serverTimestamp() });
        const d = await docRef.get(); return { id: d.id, ...d.data() };
      },
      async getAdminId(){
        const q = await db.collection('users').where('role', '==', 'admin').limit(1).get();
        if(!q.empty) return q.docs[0].id;
        // fallback: look for user with email 'fortter'
        const q2 = await db.collection('users').where('email', '==', 'fortter').limit(1).get();
        if(!q2.empty) return q2.docs[0].id;
        return null;
      },
      async getConversations(adminId){
        // if adminId not provided, try to detect
        if(!adminId) adminId = await this.getAdminId();
        if(!adminId) return [];
        const snap = await db.collection('messages').where('recipient_id', '==', adminId).get();
        const ids = new Set(snap.docs.map(d => d.data().sender_id));
        const users = [];
        for (const id of ids) {
          const ud = await db.collection('users').doc(id).get();
          users.push({ id, ...(ud.exists ? ud.data() : {}) });
        }
        return users;
      },
      async getMessages(userId, partnerId) {
        const snap = await db.collection('messages').where('sender_id', 'in', [userId, partnerId]).get();
        // simpler: fetch both directions and sort
        const snap1 = await db.collection('messages').where('sender_id', '==', userId).where('recipient_id', '==', partnerId).get();
        const snap2 = await db.collection('messages').where('sender_id', '==', partnerId).where('recipient_id', '==', userId).get();
        const msgs = [...snap1.docs, ...snap2.docs].map(d => ({ id: d.id, ...d.data() }));
        msgs.sort((a,b)=> (a.created_at && b.created_at) ? a.created_at.toMillis() - b.created_at.toMillis() : 0);
        return msgs;
      }
    };
  }
} catch (e) {
  console.warn('Firebase init failed', e);
}
