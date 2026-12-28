const origin = new URL(process.env.BACKEND_ORIGIN ?? '');

if (origin.protocol !== 'https:' || origin.href !== origin.origin + '/') {
  throw new Error('Set BACKEND_ORIGIN to the public HTTPS origin of the BasketFlow backend.');
}

export const config = {
  buildCommand: 'npm run build',
  outputDirectory: 'dist/playground/browser',
  rewrites: [
    ...['/api/v1/:path*', '/media/:path*', '/actuator/health'].map(source => ({
      source,
      destination: origin.origin + source
    })),
    { source: '/playground.html', destination: '/index.html' }
  ]
};
