const { processIdentity } = require("../services/identifyService");

async function identifyContact(req, res) {

  const { email, phoneNumber } = req.body;

  if (!email && !phoneNumber) {
    return res.status(400).json({
      message: "email or phoneNumber required"
    });
  }

  try {

    const result = await processIdentity(email, phoneNumber);

    res.status(200).json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal server error"
    });

  }
}

module.exports = { identifyContact };