/**
 * Test data helpers and fixtures
 * Provides reusable test data for E2E tests
 */

export interface TestService {
  id: string;
  type: 'hosting' | 'domain' | 'email' | 'vps' | 'cloud';
  name: string;
  status: 'active' | 'suspended' | 'pending';
}

export interface TestDomain {
  name: string;
  status: 'active' | 'expired' | 'pending_transfer';
}

export interface TestEmailAccount {
  address: string;
  quota: number;
  used: number;
}

/**
 * Generate test data for services
 */
export function generateTestServices(count: number = 3): TestService[] {
  const types: TestService['type'][] = ['hosting', 'domain', 'email'];
  const statuses: TestService['status'][] = ['active', 'suspended', 'pending'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: `service-${i + 1}`,
    type: types[i % types.length],
    name: `Test Service ${i + 1}`,
    status: statuses[i % statuses.length],
  }));
}

/**
 * Generate test domain data
 */
export function generateTestDomain(): TestDomain {
  const random = Math.random().toString(36).substring(7);
  return {
    name: `test-${random}.com`,
    status: 'active',
  };
}

/**
 * Generate test email account data
 */
export function generateTestEmailAccount(domain: string = 'example.com'): TestEmailAccount {
  const random = Math.random().toString(36).substring(7);
  return {
    address: `test-${random}@${domain}`,
    quota: 5000, // 5GB in MB
    used: Math.floor(Math.random() * 2000), // Random usage up to 2GB
  };
}

/**
 * Test file data for file management tests
 */
export const testFiles = {
  small: {
    name: 'test-small.txt',
    content: 'This is a small test file',
    size: 25, // bytes
  },
  medium: {
    name: 'test-medium.txt',
    content: 'x'.repeat(1024 * 100), // 100KB
    size: 1024 * 100,
  },
  large: {
    name: 'test-large.txt',
    content: 'x'.repeat(1024 * 100 * 100), // 10MB
    size: 1024 * 100 * 100,
  },
  oversized: {
    name: 'test-oversized.txt',
    content: 'x'.repeat(1024 * 100 * 101), // ~10.1MB (over 100MB limit)
    size: 1024 * 100 * 101,
  },
};

/**
 * Test ticket data for support ticketing tests
 */
export const testTicket = {
  subject: 'Test Support Ticket',
  description: 'This is a test support ticket description',
  severity: 'high' as const,
  category: 'technical' as const,
};

/**
 * Test VPS configuration
 */
export const testVPSConfig = {
  osImage: 'ubuntu-22.04',
  sshPublicKey: 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQ...',
  plan: 'basic',
  region: 'us-east-1',
};

/**
 * Test auto-scaling configuration
 */
export const testAutoScalingConfig = {
  minInstances: 2,
  maxInstances: 10,
  cpuThreshold: 75,
  memoryThreshold: 80,
  cooldownPeriod: 300, // 5 minutes in seconds
};
