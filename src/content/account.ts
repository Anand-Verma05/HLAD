// ─────────────────────────────────────────────────────────────────────────────
// ACCOUNT TEXT — the member's own profile page (/profile) and the admin panel (/admin,
// /admin/events, /admin/gallery, /admin/alumni): headings, explanations and the pop-up messages.
// Form field labels inside these tools stay next to their inputs in the page files.
// ─────────────────────────────────────────────────────────────────────────────

export const profilePage = {
  editTitle: "Edit your details",
  editTitleHindi: "विवरण बदलें",
  previewNote: "Changes preview above as you type.",
  changePhoto: "Change photo",
  removePhoto: "Remove photo",
  detailsHeading: "Details",
  /** Note under the photo for people who already appear on the Team page. */
  onTeamNote: {
    before: "You appear on the",
    link: "Team page",
    after: ". Your photo, batch, branch, club teams and social links are public; your email and phone number are not.",
  },
  /** Note for people who don't appear on the Team page yet. */
  notOnTeamNote: {
    before: "Once an admin makes you a",
    role: "Member",
    after: ", you'll appear on the Team page. Fill in your details now so you're ready.",
  },
  savedToast: "Profile saved",
  photoUpdatedToast: "Photo updated",
  photoRemovedToast: "Photo removed",
};

export const adminPanel = {
  eyebrow: "Admin panel",
  tabs: {
    members: "Members",
    gallery: "Gallery",
    events: "Events",
    alumni: "Alumni",
    library: "Library",
  },
  noAccess: {
    title: "No access",
    text: "You don't have permission to manage this section.",
  },
  adminsOnly: {
    title: "Admins only",
    text: "This page is only available to club admins.",
  },

  members: {
    title: "Manage members",
    ownerHelp: "As owner you can promote or demote anyone to User, Member or Admin.",
    adminHelp: "As admin you can move users and members between User and Member.",
  },

  events: {
    title: "Events",
    subtitle: "Add, edit, reorder or hide the club's events. Featured events appear on the home page.",
  },

  alumni: {
    title: "Alumni",
    subtitle: "Add former members. Emails and phone numbers are only ever shown here, never on the website.",
  },

  gallery: {
    title: "Gallery",
    subtitle: "Create albums for each event and upload photos. Click an album to manage it.",
    albumTitle: "Manage album",
  },
};
