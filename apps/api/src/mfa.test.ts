import { describe, expect, it } from 'vitest';
import type { Request, Response } from 'express';
import { createAccessToken, createMfaChallenge, decryptMfaSecret, encryptMfaSecret, requireAdmin, verifyMfaChallenge } from './auth.js';

describe('staff MFA security',()=>{
  it('encrypts authenticator secrets before database storage',()=>{
    const secret='JBSWY3DPEHPK3PXP';
    const encrypted=encryptMfaSecret(secret);
    expect(encrypted).not.toContain(secret);
    expect(decryptMfaSecret(encrypted)).toBe(secret);
  });

  it('accepts only signed short-lived MFA challenges',()=>{
    const token=createMfaChallenge({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});
    expect(verifyMfaChallenge(token)).toMatchObject({sub:'507f1f77bcf86cd799439011',purpose:'staff-mfa'});
    expect(()=>verifyMfaChallenge(`${token}x`)).toThrow();
  });

  it('never lets an MFA challenge or a login token stand in for the other',()=>{
    const staff={id:'507f1f77bcf86cd799439011',role:'superadmin',email:'admin@gharkeswaad.in'};
    const attempt=(token:string)=>{
      let status=200;let passed=false;
      const res={status(code:number){status=code;return this},json(){return this}} as unknown as Response;
      requireAdmin({headers:{authorization:`Bearer ${token}`}} as Request,res,()=>{passed=true});
      return {status,passed};
    };
    expect(attempt(createAccessToken(staff))).toEqual({status:200,passed:true});
    expect(attempt(createMfaChallenge(staff))).toEqual({status:401,passed:false});
    expect(()=>verifyMfaChallenge(createAccessToken(staff))).toThrow();
  });
});
