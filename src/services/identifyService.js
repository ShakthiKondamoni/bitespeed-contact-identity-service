const prisma = require("../prisma/client");

async function processIdentity(email, phoneNumber) {

  const matchedContacts = await prisma.contact.findMany({
    where: {
      OR: [
        { email: email || undefined },
        { phoneNumber: phoneNumber || undefined }
      ]
    }
  });

  // Case 1: No contact exists
  if (matchedContacts.length === 0) {

    const newContact = await prisma.contact.create({
      data: {
        email,
        phoneNumber,
        linkPrecedence: "primary"
      }
    });

    return {
      contact: {
        primaryContatctId: newContact.id,
        emails: email ? [email] : [],
        phoneNumbers: phoneNumber ? [phoneNumber] : [],
        secondaryContactIds: []
      }
    };
  }

  // Find oldest primary
  let primaryContact = matchedContacts
    .filter(c => c.linkPrecedence === "primary")
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];

  if (!primaryContact) {
    primaryContact = matchedContacts[0];
  }

  // Merge multiple primaries
  const otherPrimaries = matchedContacts.filter(
    c => c.linkPrecedence === "primary" && c.id !== primaryContact.id
  );

  for (let contact of otherPrimaries) {

    await prisma.contact.update({
      where: { id: contact.id },
      data: {
        linkPrecedence: "secondary",
        linkedId: primaryContact.id
      }
    });

  }

  const emails = new Set();
  const phones = new Set();
  const secondaryIds = [];

  for (let contact of matchedContacts) {

    if (contact.email) emails.add(contact.email);
    if (contact.phoneNumber) phones.add(contact.phoneNumber);

    if (contact.linkPrecedence === "secondary") {
      secondaryIds.push(contact.id);
    }
  }

  if (email) emails.add(email);
  if (phoneNumber) phones.add(phoneNumber);

  const emailExists = matchedContacts.some(c => c.email === email);
  const phoneExists = matchedContacts.some(c => c.phoneNumber === phoneNumber);

  if (!emailExists || !phoneExists) {

    const newSecondary = await prisma.contact.create({
      data: {
        email,
        phoneNumber,
        linkedId: primaryContact.id,
        linkPrecedence: "secondary"
      }
    });

    secondaryIds.push(newSecondary.id);

  }

  return {
    contact: {
      primaryContatctId: primaryContact.id,
      emails: Array.from(emails),
      phoneNumbers: Array.from(phones),
      secondaryContactIds: secondaryIds
    }
  };

}

module.exports = { processIdentity };