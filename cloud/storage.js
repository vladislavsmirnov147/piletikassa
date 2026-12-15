import {
  ref,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';

import { randomUUID } from 'node:crypto';

import {
  storageRules
} from '../materials/storage-base.js';

export { cacheHeader } from '../materials/cache-header.js';

export { SPA_REWRITE } from '../materials/spa-rewrite.js';

export const EVENT_IMAGE_RULES = `
    function isOrganizer(eventId) {
      return request.auth != null
        && firestore.get(
          /databases/(default)/documents/events/$(eventId)
        ).data.organizerId == request.auth.uid;
    }

    match /events/{eventId}/{file} {
      allow read: if true;

      allow create, update: if isOrganizer(eventId)
        && isImage();

      allow delete: if isOrganizer(eventId);
    }
`;

export const STORAGE_RULES = storageRules(
  EVENT_IMAGE_RULES
);

export const TWO_STEPS = [
  'ENNE üleslaadimist kontrollib reegel õigusi, suurust ja sisutüüpi',
  'PÄRAST üleslaadimist kontrollib päästik faili tegelikku sisu'
];

export const CONTENT_TYPE_WARNING =
  'contentType tuleb kliendilt ja seda saab võltsida. Faili tegelikku sisu tuleb eraldi kontrollida.';

export const LINK_KIND = {
  download: 'getDownloadURL annab märgiga allalaadimislingi',

  signed: 'Allkirjastatud URL luuakse serveris ja kehtib piiratud aja',

  expires: 'getDownloadURL EI AEGU ise, vaid kehtib kuni märgi tühistamiseni',

  goodFor: 'Avalikud sündmuste pildid',

  badFor: 'Arvete, piletite ja tundlike dokumentide jaoks tuleb kasutada ajutist allkirjastatud URL-i'
};

export function pickLinkKind({
  isPublic,
  mustExpire
}) {
  if (isPublic && !mustExpire) {
    return 'getDownloadURL';
  }

  return 'allkirjastatud URL serveris';
}

function safeSegment(value) {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value === '.' ||
    value === '..' ||
    /[/\\\u0000-\u001f\u007f]/.test(value)
  ) {
    throw new RangeError('Vigane tee osa');
  }

  return value;
}

export const PATHS = {
  eventImage(eventId, fileName) {
    return `events/${safeSegment(eventId)}/${safeSegment(fileName)}`;
  },

  userFile(uid, fileName) {
    return `users/${safeSegment(uid)}/${safeSegment(fileName)}`;
  }
};

export function fromExtension(name) {
  const match = String(name)
    .toLowerCase()
    .match(/\.([a-z0-9]+)$/);

  const extension = match?.[1];

  const allowed = [
    'png',
    'jpg',
    'jpeg',
    'webp',
    'pdf'
  ];

  return allowed.includes(extension)
    ? `.${extension}`
    : '.bin';
}

export function safePath(
  uid,
  originalName,
  random = randomUUID()
) {
  const fileName =
    safeSegment(random) +
    fromExtension(originalName);

  return {
    path: PATHS.userFile(uid, fileName),

    metadata: {
      customMetadata: {
        originalName: String(originalName)
      }
    }
  };
}

export async function uploadEventImage(
  storage,
  {
    eventId,
    content,
    name,
    type,
    random = randomUUID()
  }
) {
  const fileName =
    safeSegment(random) +
    fromExtension(name);

  const path = PATHS.eventImage(
    eventId,
    fileName
  );

  const metadata = {
    contentType: type ?? 'application/octet-stream',

    customMetadata: {
      originalName: String(name)
    }
  };

  const fileRef = ref(storage, path);

  const result = await uploadBytes(
    fileRef,
    content,
    metadata
  );

  const link = await getDownloadURL(
    result.ref
  );

  return {
    path,
    type: result.metadata.contentType,
    link
  };
}

export const HOSTING = {
  gets: [
    'HTTPS ja automaatsed sertifikaadid',
    'CDN ja staatiliste failide kiire edastamine',
    'Kohandatud domeen',
    'Vahemälupäised',
    'Üheleherakenduse marsruutide ümberkirjutamine',
    'Eelvaatekanalid ja versioonid'
  ],

  cannotDo: [
    'Püsiv Node.js server',
    'WebSocket server',
    'Andmebaasi haldamine',
    'Serveripoolne äriloogika ilma lisateenuseta'
  ]
};

export const DEPLOY = {
  live: 'firebase deploy --only hosting',

  preview: 'firebase hosting:channel:deploy preview',

  back: 'firebase hosting:clone SITE_ID:@VERSION_ID SITE_ID:live'
};