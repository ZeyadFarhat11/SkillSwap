const { STARTER_POINTS, USER_ROLES } = require('../config/constants');
const matchingService = require('../services/matchingService');

function home(req, res) {
  if (req.session?.user) {
    return res.redirect(
      req.session.user.role === USER_ROLES.ADMIN ? '/admin/users' : '/suggestions'
    );
  }

  return res.render('pages/welcome', {
    title: 'Welcome',
    hideSidebar: true,
    hideFooter: true,
    bodyClass: 'min-h-screen w-full flex flex-col justify-center items-center px-4 font-sans select-none bg-[#f6f8fd]',
  });
}

function welcomePoints(_req, res) {
  return res.render('pages/welcomePoints', {
    title: 'You Earned Points!',
    hideSidebar: true,
    hideFooter: true,
    bodyClass: 'min-h-screen bg-[#eef2fc] flex items-center justify-center p-4 antialiased font-sans',
    starterPoints: STARTER_POINTS,
  });
}

async function suggestions(req, res, next) {
  try {
    const currentUserId = req.session.user.id;

    const matches = await matchingService.getSuggestions(currentUserId);

    return res.render('pages/suggestions', {
      title: 'Suggestions',
      useSidebar: true,
      hideFooter: true,
      activeNav: 'suggestions',
      bodyClass: 'bg-[#F4F7FC] text-slate-800 antialiased min-h-screen',
      matches,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  home,
  welcomePoints,
  suggestions,
};
