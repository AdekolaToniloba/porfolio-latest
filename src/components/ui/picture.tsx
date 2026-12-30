import { getImageProps, type ImageProps } from 'next/image';

/** An optimised image without next/image's client code. The sizes are worked out while rendering on the server. */
export function Picture(props: ImageProps) {
  const { props: img } = getImageProps(props);
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt is required by ImageProps
  return <img {...img} />;
}
