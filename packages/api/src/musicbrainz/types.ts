/** MusicBrainz API type definitions */

export interface MBArtistCredit {
  name: string;
  artist: {
    id: string;
    name: string;
    "sort-name": string;
    disambiguation?: string;
  };
}

export interface MBReleaseGroup {
  id: string; // MBID
  title: string;
  "primary-type"?: string; // Album, EP, Single
  "first-release-date"?: string;
  "artist-credit"?: MBArtistCredit[];
  tags?: { name: string; count: number }[];
  releases?: MBRelease[];
}

export interface MBRelease {
  id: string;
  title: string;
  date?: string;
  country?: string;
  "track-count"?: number;
  media?: MBMedia[];
}

export interface MBMedia {
  position: number;
  format?: string;
  "track-count": number;
  tracks?: MBTrack[];
}

export interface MBTrack {
  id: string;
  number: string;
  title: string;
  length?: number; // milliseconds
  recording: {
    id: string;
    title: string;
    length?: number;
  };
}

export interface MBArtist {
  id: string;
  name: string;
  "sort-name": string;
  type?: string; // Person, Group
  country?: string;
  disambiguation?: string;
  "life-span"?: {
    begin?: string;
    end?: string;
    ended: boolean;
  };
  tags?: { name: string; count: number }[];
  "release-groups"?: MBReleaseGroup[];
}

export interface MBSearchResult<T> {
  created: string;
  count: number;
  offset: number;
  "release-groups"?: T[];
  artists?: T[];
}
