#!/usr/bin/env node

/**
 * Complete Backend Setup Script
 * Runs all checks and creates everything needed
 * Run: node scripts/setup-backend.js
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execute = promisify(exec);

async function runCommand(command, description) {
  console.log(`\n▶️  ${description}...`);
  try {
    const { stdout, stderr } = await execute(command);
    if (stderr && !stderr.includes('warning')) {
      console.log('⚠️  ', stderr);
    }
    if (stdout) {
      console.log('✅ Done\n');
    }
    return true;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return false;
  }
}

async function setupBackend() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 COMPLETE BACKEND SETUP');
  console.log('='.repeat(60));
  
  const steps = [
    {
      cmd: 'node scripts/diagnose-backend.js',
      desc: 'Running diagnostics'
    },
    {
      cmd: 'node scripts/init-db.js',
      desc: 'Initializing database'
    },
    {
      cmd: 'node scripts/check-and-seed.js',
      desc: 'Creating test data'
    }
  ];
  
  console.log('\n📋 Running setup steps...\n');
  
  for (const step of steps) {
    const success = await runCommand(step.cmd, step.desc);
    if (!success && step.cmd.includes('diagnose')) {
      console.log('\n❌ Diagnostics failed. Please fix issues and try again.\n');
      return false;
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✨ SETUP COMPLETE!');
  console.log('='.repeat(60));
  console.log('\n🎯 Next step: Start the backend server');
  console.log('\n   npm run backend\n');
  console.log('Then in another terminal:\n');
  console.log('   npm run dev\n');
  console.log('='.repeat(60) + '\n');
  
  return true;
}

(async () => {
  const success = await setupBackend();
  process.exit(success ? 0 : 1);
})();
