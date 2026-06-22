import * as dotenv from 'dotenv';

// Loaded directly here (not just in playwright.config.ts) since ES module
// imports resolve before this file's own code runs - if a test file imports
// this module first, env vars would otherwise read as undefined.
dotenv.config({ quiet: true });

export interface LoginCredentials {
  username: string;
  password: string;
}

// SauceDemo's standard_user/secret_sauce is publicly documented and not
// sensitive in itself, but sourced from env rather than hardcoded as a
// matter of secure-by-default practice.
export const validUser: LoginCredentials = {
  username: process.env.VALID_USERNAME ?? '',
  password: process.env.VALID_PASSWORD ?? '',
};

export interface NegativeLoginScenario {
  scenario: string;
  username: string;
  password: string;
  expectedError: string;
}

// problem_user / performance_glitch_user are excluded - they have known
// by-design UI defects/delays better suited to dedicated exploratory checks
// than core login validation.
export const negativeLoginScenarios: NegativeLoginScenario[] = [
  {
    scenario: 'locked out user',
    username: 'locked_out_user',
    password: 'secret_sauce',
    expectedError: 'Sorry, this user has been locked out.',
  },
  {
    scenario: 'incorrect password',
    username: 'standard_user',
    password: 'wrong_password',
    expectedError: 'Username and password do not match any user in this service',
  },
  {
    scenario: 'unregistered username',
    username: 'not_a_real_user',
    password: 'secret_sauce',
    expectedError: 'Username and password do not match any user in this service',
  },
  {
    scenario: 'empty username',
    username: '',
    password: 'secret_sauce',
    expectedError: 'Username is required',
  },
  {
    scenario: 'empty password',
    username: 'standard_user',
    password: '',
    expectedError: 'Password is required',
  },
  {
    scenario: 'both fields empty',
    username: '',
    password: '',
    expectedError: 'Username is required',
  },
];
