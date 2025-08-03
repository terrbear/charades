#!/usr/bin/env node

// Quick debug script to check environment and certificates
const fs = require('fs');
const path = require('path');

console.log('🔍 Debug Information:');
console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`   Working directory: ${process.cwd()}`);
console.log('');

const certPaths = [
  { cert: 'localhost+3.pem', key: 'localhost+3-key.pem' },
  { cert: 'certificates/localhost.pem', key: 'certificates/localhost-key.pem' },
  { cert: '.next/server/certs/localhost.crt', key: '.next/server/certs/localhost.key' }
];

console.log('📋 Certificate paths:');
certPaths.forEach((certPath, index) => {
  const fullCertPath = path.join(process.cwd(), certPath.cert);
  const fullKeyPath = path.join(process.cwd(), certPath.key);
  
  console.log(`   ${index + 1}. ${certPath.cert} / ${certPath.key}`);
  console.log(`      Cert: ${fs.existsSync(fullCertPath) ? '✅' : '❌'} ${fullCertPath}`);
  console.log(`      Key:  ${fs.existsSync(fullKeyPath) ? '✅' : '❌'} ${fullKeyPath}`);
  console.log('');
});

const isDevelopment = process.env.NODE_ENV === 'development';
console.log(`🎯 isDevelopment: ${isDevelopment}`);

console.log('');
console.log('💡 To run in development mode:');
console.log('   NODE_ENV=development npm run dev:server');
console.log('   or');
console.log('   NODE_ENV=development npm run dev:https');
