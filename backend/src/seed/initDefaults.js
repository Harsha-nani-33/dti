const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Admin = require('../models/Admin');
const AwarenessContent = require('../models/AwarenessContent');

const defaultAwarenessItems = [
  {
    title: 'Harmful Effects of Paddy Straw Burning',
    titleTe: 'వరి గడ్డి దహనం వల్ల కలిగే హానికర ప్రభావాలు',
    titleHi: 'धान की पराली जलाने के हानिकारक प्रभाव',
    summary:
      'Paddy straw burning causes village-wide air pollution, releases harmful gases, affects respiratory health, destroys beneficial soil microorganisms, reduces soil moisture and organic matter, and increases dependency on chemical fertilizers and pesticides.',
    summaryTe:
      'వరి గడ్డి దహనం గ్రామవ్యాప్త వాయు కాలుష్యానికి కారణమవుతుంది, హానికర వాయువులను విడుదల చేస్తుంది, శ్వాసకోశ ఆరోగ్యాన్ని దెబ్బతీస్తుంది, మట్టిలోని ఉపయుక్త సూక్ష్మజీవులను నాశనం చేస్తుంది మరియు రసాయన ఎరువులపై ఆధారపడటాన్ని పెంచుతుంది.',
    summaryHi:
      'धान की पराली जलाने से पूरे गांव में वायु प्रदूषण होता है, हानिकारक गैसें निकलती हैं, श्वसन स्वास्थ्य प्रभावित होता है, लाभकारी मिट्टी के सूक्ष्मजीव नष्ट होते हैं, मिट्टी की नमी कम होती है और रासायनिक उर्वरकों पर निर्भरता बढ़ती है।',
    category: 'problem',
    isPublished: true
  },
  {
    title: 'Low-Cost Bio-Decomposer Method (₹50 / Acre)',
    titleTe: 'తక్కువ ఖర్చు బయో-డీకంపోజర్ పద్ధతి (ఎకరాకు ₹50)',
    titleHi: 'कम लागत वाली बायो-डीकंपोजर विधि (₹50 / एकड़)',
    summary:
      'One packet of bio-decomposer costs approximately ₹50 and covers one acre. Farmers can also prepare the decomposer mixture at home so microorganisms convert crop residue into valuable organic matter.',
    summaryTe:
      'ఒక బయో-డీకంపోజర్ ప్యాకెట్ ధర సుమారు ₹50 మరియు ఇది ఒక ఎకరాకు సరిపోతుంది. రైతులు ఇంట్లోనే డీకంపోజర్ మిశ్రమాన్ని తయారు చేసుకొని పంట అవశేషాలను సేంద్రియ పదార్థంగా మార్చవచ్చు.',
    summaryHi:
      'बायो-डीकंपोजर का एक पैकेट लगभग ₹50 का होता है और एक एकड़ के लिए पर्याप्त होता है। किसान घर पर भी डीकंपोजर घोल तैयार कर सकते हैं जिससे सूक्ष्मजीव फसल अवशेषों को जैविक खाद में बदल देते हैं।',
    category: 'method',
    isPublished: true
  },
  {
    title: 'Four Simple Steps for Field Application',
    titleTe: 'పొలంలో ఉపయోగించే నాలుగు సులభ దశలు',
    titleHi: 'खेत में उपयोग के चार सरल चरण',
    summary:
      '1. Leave harvested paddy straw in the field. 2. Prepare the decomposer mixture. 3. Spray it evenly over the crop residue. 4. Allow microorganisms to decompose the straw and enrich the soil.',
    summaryTe:
      '1. కోసిన వరి గడ్డిని పొలంలోనే వదిలేయండి. 2. డీకంపోజర్ మిశ్రమాన్ని తయారు చేయండి. 3. పంట అవశేషాలపై సమానంగా పిచికారీ చేయండి. 4. సూక్ష్మజీవులు గడ్డిని కుళ్ళింపజేసి మట్టిని సారవంతం చేయనివ్వండి.',
    summaryHi:
      '1. कटाई के बाद धान की पराली को खेत में ही रहने दें। 2. डीकंपोजर घोल तैयार करें। 3. फसल अवशेषों पर समान रूप से छिड़काव करें। 4. सूक्ष्मजीवों को पराली सड़ाकर मिट्टी को उपजाऊ बनाने दें।',
    category: 'field-tips',
    isPublished: true
  },
  {
    title: 'Soil & Environmental Benefits',
    titleTe: 'మట్టి మరియు పర్యావరణ ప్రయోజనాలు',
    titleHi: 'मिट्टी और पर्यावरण के लाभ',
    summary:
      'The Bio-Decomposer Method protects beneficial soil microorganisms, maintains soil moisture, improves soil structure, reduces crop residue burning, and promotes eco-friendly agricultural waste management.',
    summaryTe:
      'బయో-డీకంపోజర్ పద్ధతి మట్టిలోని ఉపయుక్త సూక్ష్మజీవులను కాపాడుతుంది, మట్టిలో తేమను నిలుపుతుంది, మట్టి నిర్మాణాన్ని మెరుగుపరుస్తుంది మరియు పంట అవశేషాల దహనాన్ని తగ్గిస్తుంది.',
    summaryHi:
      'बायो-डीकंपोजर विधि मिट्टी के लाभकारी सूक्ष्मजीवों की रक्षा करती है, मिट्टी की नमी बनाए रखती है, मिट्टी की संरचना सुधारती है और पराली जलाने को कम करती है।',
    category: 'benefits',
    isPublished: true
  }
];

const ensureDefaultAdminAndContent = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ecoresidue.gov.in').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminPassword, salt);
    adminUser = await User.create({
      name: 'Portal Administrator',
      email: adminEmail,
      mobile: '9999999999',
      passwordHash,
      role: 'admin',
      isActive: true
    });
    console.log(`Default admin user created: ${adminEmail}`);
  }

  const existingAdminProfile = await Admin.findOne({ userId: adminUser._id });
  if (!existingAdminProfile) {
    await Admin.create({
      userId: adminUser._id,
      fullName: 'Portal Administrator',
      email: adminEmail,
      department: 'Department of Agricultural Residue Management',
      designation: 'Chief Project Coordinator',
      employeeId: 'AGRI-ADM-001'
    });
  }

  const awarenessCount = await AwarenessContent.countDocuments();
  if (awarenessCount === 0) {
    await AwarenessContent.insertMany(
      defaultAwarenessItems.map((item) => ({ ...item, createdBy: adminUser._id }))
    );
    console.log('Seeded initial DTI awareness content.');
  }
};

module.exports = { ensureDefaultAdminAndContent };
