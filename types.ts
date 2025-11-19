export interface ImageFile {
  base64: string;
  type: string;
  name: string;
}

export interface PosterTextContent {
  headline: string;
  body: string;
  callToAction: string;
}

export interface GeneratedContent {
  image: Omit<ImageFile, 'name'>;
  textContent: PosterTextContent;
}
