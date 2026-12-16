import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RY_AGRI_CONTACT,
  formatWhatsAppDigits,
  buildWhatsAppUrl,
} from './contact';

test('RY_AGRI_CONTACT stores verified Facebook contact details', () => {
  assert.equal(RY_AGRI_CONTACT.whatsappDisplay, '+267 74 448 655');
  assert.equal(RY_AGRI_CONTACT.whatsappDigits, '26774448655');
  assert.equal(RY_AGRI_CONTACT.phoneDisplay, '+267 396 0357');
  assert.equal(RY_AGRI_CONTACT.email, 'Adminbw@ryagri.com');
  assert.equal(RY_AGRI_CONTACT.address, 'No 4, Lot 28, Mmamashia, Botswana');
  assert.equal(
    RY_AGRI_CONTACT.facebookUrl,
    'https://www.facebook.com/profile.php?id=61558207034294'
  );
  assert.equal(
    RY_AGRI_CONTACT.logoUrl,
    '/assets/aistudio/Red_and_White_RYACRI_Oval_Logo_1171a033.png'
  );
});

test('formatWhatsAppDigits strips spaces, plus signs, and punctuation', () => {
  assert.equal(formatWhatsAppDigits('+267 74 448 655'), '26774448655');
  assert.equal(formatWhatsAppDigits('+267-396-0357'), '2673960357');
  assert.equal(formatWhatsAppDigits('77 587 774'), '26777587774');
});

test('buildWhatsAppUrl constructs valid wa.me links with encoded text', () => {
  const defaultUrl = buildWhatsAppUrl();
  assert.ok(defaultUrl.startsWith('https://wa.me/26774448655?text='));
  assert.ok(defaultUrl.includes('RY%20AGRI%20Botswana'));

  const bareUrl = buildWhatsAppUrl('   ');
  assert.equal(bareUrl, 'https://wa.me/26774448655');

  const customUrl = buildWhatsAppUrl('Quote Ref RY-01', '+267 74 448 655');
  assert.equal(
    customUrl,
    'https://wa.me/26774448655?text=Quote%20Ref%20RY-01'
  );
});
