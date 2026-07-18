const cyberCells = require("../data/cyberCells.json");

const nationalContacts = {
  helpline: "1930",
  emergency: "112",
  portal: "https://cybercrime.gov.in",
  certIn: "https://www.cert-in.org.in",
};

const normalize = (value = "") => value.toString().trim().toLowerCase();

const formatLocalContact = (contact) => ({
  name: contact.name || "",
  phone: contact.phone || "",
  email: contact.email || "",
  address: contact.address || "",
  website: contact.website || "",
});

const getEmergencyContacts = (req, res) => {
  const requestedState = normalize(req.query.state);
  const requestedCity = normalize(req.query.city);

  const matchingLocations = cyberCells.filter((location) => {
    const stateMatches =
      !requestedState || normalize(location.state) === requestedState;
    const cityMatches =
      !requestedCity || normalize(location.city) === requestedCity;

    return stateMatches && cityMatches;
  });

  const local = matchingLocations.flatMap((location) =>
    location.contacts.map(formatLocalContact)
  );

  if ((requestedState || requestedCity) && local.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No local cyber cell found for the requested location",
      national: nationalContacts,
      local: [],
    });
  }

  return res.status(200).json({
    success: true,
    national: nationalContacts,
    local,
  });
};

module.exports = {
  getEmergencyContacts,
};
