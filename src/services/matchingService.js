
const path = require('path');
const { spawn } = require('child_process');

const userModel = require('../models/userModel');
const skillModel = require('../models/skillModel');
const availabilityModel = require('../models/availabilityModel');
const sessionModel = require('../models/sessionModel');

const {
  SKILL_TYPES,
  SESSION_STATUSES,
  ML_TIMEOUT_MS,
} = require('../config/constants');

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const PYTHON_SCRIPT = path.join(PROJECT_ROOT, 'ml', 'predict.py');

function getTimeInMinutes(value) {
  const date = new Date(value);

  return date.getUTCHours() * 60 + date.getUTCMinutes();
}

function countOverlappingSlots(userSlots, providerSlots) {
  let count = 0;

  for (const userSlot of userSlots) {
    for (const providerSlot of providerSlots) {
      if (userSlot.dayOfWeek !== providerSlot.dayOfWeek) {
        continue;
      }

      const start = Math.max(
        getTimeInMinutes(userSlot.startTime),
        getTimeInMinutes(providerSlot.startTime)
      );

      const end = Math.min(
        getTimeInMinutes(userSlot.endTime),
        getTimeInMinutes(providerSlot.endTime)
      );

      if (end > start) {
        count++;
      }
    }
  }

  return Math.min(count, 10);
}

function calculateSkillLevelFit(wantedLevel, offeredLevel) {
  const levels = {
    beginner: 1,
    intermediate: 2,
    advanced: 3,
  };

  const wanted = levels[wantedLevel] || 1;
  const offered = levels[offeredLevel] || 1;

  return Math.min(offered / wanted, 1);
}

function calculateAverageRating(ratings) {
  if (!ratings.length) {
    return 3.75;
  }

  const total = ratings.reduce(
    (sum, rating) => sum + rating.stars,
    0
  );

  return total / ratings.length;
}

function calculateReliability(sessions) {
  const finishedSessions = sessions.filter(
    (session) =>
      session.status === SESSION_STATUSES.COMPLETED ||
      session.status === SESSION_STATUSES.CANCELLED
  );

  if (!finishedSessions.length) {
    return 0.7;
  }

  const completed = finishedSessions.filter(
    (session) => session.status === SESSION_STATUSES.COMPLETED
  ).length;

  return completed / finishedSessions.length;
}

function runPythonModel(candidates) {
  return new Promise((resolve, reject) => {
    const python = process.env.PYTHON_COMMAND || 'py';

    const child = spawn(python, [PYTHON_SCRIPT], {
      cwd: PROJECT_ROOT,
      windowsHide: true,
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        reject(new Error('Python model timed out.'));
      }
    }, ML_TIMEOUT_MS);

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('error', (error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(error);
      }
    });

    child.on('close', (code) => {
      if (settled) return;

      settled = true;
      clearTimeout(timeout);

      if (code !== 0) {
        return reject(
          new Error(stderr || `Python exited with code ${code}`)
        );
      }

      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error('Invalid response from Python model.'));
      }
    });

    child.stdin.on('error', () => {
      // The child process may close stdin while shutting down.
    });

    child.stdin.end(JSON.stringify({ candidates }));
  });
}

async function getSuggestions(currentUserId) {
  const [
    currentUserSkills,
    currentUserAvailability,
    providers,
  ] = await Promise.all([
    skillModel.listUserSkills(currentUserId),
    availabilityModel.listUserAvailability(currentUserId),
    userModel.findActivePeersWithOfferedSkills(currentUserId),
  ]);

  const wantedSkills = currentUserSkills.filter(
    (item) => item.type === SKILL_TYPES.WANT
  );
const offeredSkillIds = new Set(
  currentUserSkills
    .filter((item) => item.type === SKILL_TYPES.OFFER)
    .map((item) => item.skillId)
);

  if (!wantedSkills.length || !providers.length) {
    return [];
  }

  const wantedSkillIds = new Set(
    wantedSkills.map((item) => item.skillId)
  );

  const eligibleProviders = providers
  .map((provider) => {
    const offeredSkills = provider.userSkills.filter(
      (item) => item.type === SKILL_TYPES.OFFER
    );

    const matchingSkills = offeredSkills.filter(
      (item) => wantedSkillIds.has(item.skillId)
    );

    const providerWantsMySkills = provider.userSkills.some(
      (item) =>
        item.type === SKILL_TYPES.WANT &&
        offeredSkillIds.has(item.skillId)
    );

    return {
      ...provider,
      offeredSkills,
      matchingSkills,
      isMutual: providerWantsMySkills,
    };
  })
  .filter((provider) => provider.matchingSkills.length > 0);

  if (!eligibleProviders.length) {
    return [];
  }

  const candidates = await Promise.all(
    eligibleProviders.map(async (provider) => {
      const [
        providerAvailability,
        providerSessions,
      ] = await Promise.all([
        availabilityModel.listUserAvailability(provider.id),
        sessionModel.findByUserId(provider.id),
      ]);

      const teachingSessions = providerSessions.filter(
        (session) => Number(session.instructorId) === Number(provider.id)
      );

      const sharedSlots = countOverlappingSlots(
        currentUserAvailability,
        providerAvailability
      );

      const bestSkillFit = Math.max(
        ...provider.matchingSkills.map((offeredSkill) => {
          const wantedSkill = wantedSkills.find(
            (item) => item.skillId === offeredSkill.skillId
          );

          return calculateSkillLevelFit(
            wantedSkill.level,
            offeredSkill.level
          );
        })
      );

      const rating = calculateAverageRating(provider.receivedRatings);
      const reliability = calculateReliability(teachingSessions);

      return {
        id: provider.id,
        a_gets: 1,
        skill_level_fit: bestSkillFit,
        shared_slots: sharedSlots,
        availability_ratio: Math.min(sharedSlots / 7, 1),
        provider_rating: rating,
        provider_reliability: reliability,
      };
    })
  );

  const predictions = await runPythonModel(candidates);

  const predictionMap = new Map(
    predictions.map((prediction) => [
      prediction.id,
      prediction.score,
    ])
  );

  return eligibleProviders
    .map((provider) => {
      const rating = calculateAverageRating(provider.receivedRatings);

      return {
        id: provider.id,
	isMutual: provider.isMutual,
        name: provider.name,
        avatarPath: provider.avatarPath,
        roleTitle: 'SkillSwap Member',
        rating: provider.receivedRatings.length
          ? rating.toFixed(1)
          : 'New',
        score: predictionMap.get(provider.id) || 0,
        teaches: provider.offeredSkills.map(
          (item) => item.skill.skillName
        ),
learns: provider.userSkills
  .filter((item) => item.type === SKILL_TYPES.WANT)
  .map((item) => item.skill.skillName),
        ctaHref: `/requests?peerId=${provider.id}`,
        ctaLabel: 'Schedule Swap',
      };
    })
    .filter((provider) => predictionMap.has(provider.id))
    .sort((a, b) => {
  if (a.isMutual !== b.isMutual) {
    return Number(b.isMutual) - Number(a.isMutual);
  }

  return b.score - a.score;
});
}

module.exports = {
  getSuggestions,
};
