const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const defaultFrames = [
  {
    id: 'sweetheart-pink',
    name: 'Sweethearts Pink',
    category: 'Couple',
    previewImage: '/frames/sweetheart-pink.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFE4E6',
      textColor: '#BE123C',
      borderWidth: 28,
      gap: 16,
      logoText: '💖 Sweethearts 💕',
      tagline: 'Glannard Pixel • Captured Love',
      decoration: 'hearts'
    })
  },
  {
    id: 'starry-night',
    name: 'Starry Night',
    category: 'Seasonal',
    previewImage: '/frames/starry-night.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#1E1B4B',
      textColor: '#FEF08A',
      borderWidth: 28,
      gap: 16,
      logoText: '✨ Starry Night ✨',
      tagline: 'Capture Every Pixel',
      decoration: 'stars'
    })
  },
  {
    id: 'party-celebration',
    name: 'Party Confetti',
    category: 'Birthday',
    previewImage: '/frames/party-celebration.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFF7ED',
      textColor: '#EA580C',
      borderWidth: 28,
      gap: 16,
      logoText: '🎉 Let\'s Celebrate 🎈',
      tagline: 'Four Shots, Endless Memories',
      decoration: 'party'
    })
  },
  {
    id: 'classic-black',
    name: 'Classic Black',
    category: 'Classic',
    previewImage: '/frames/classic-black.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#0F172A',
      textColor: '#F8FAFC',
      borderWidth: 24,
      gap: 16,
      logoText: 'Glannard Pixel',
      tagline: 'Snap. Smile. Remember.',
      decoration: 'none'
    })
  },
  {
    id: 'classic-white',
    name: 'Classic White',
    category: 'Classic',
    previewImage: '/frames/classic-white.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFFFFF',
      textColor: '#0F172A',
      borderWidth: 24,
      gap: 16,
      logoText: 'Glannard Pixel',
      tagline: 'Four Shots, Endless Memories',
      decoration: 'none'
    })
  },
  {
    id: 'minimalist-gray',
    name: 'Minimalist Slate',
    category: 'Minimalist',
    previewImage: '/frames/minimalist-gray.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#64748B',
      textColor: '#F8FAFC',
      borderWidth: 24,
      gap: 16,
      logoText: 'Glannard Pixel',
      tagline: 'Capture Every Pixel',
      decoration: 'none'
    })
  },
  {
    id: 'birthday-party',
    name: 'Confetti Yellow',
    category: 'Birthday',
    previewImage: '/frames/birthday-party.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FEF08A',
      textColor: '#854D0E',
      borderWidth: 24,
      gap: 16,
      logoText: '🎈 Happy Birthday 🎉',
      tagline: 'Glannard Pixel • Party Edition',
      decoration: 'none'
    })
  },
  {
    id: 'graduation-cap',
    name: 'Graduation Navy',
    category: 'Graduation',
    previewImage: '/frames/graduation-cap.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#1E3A8A',
      textColor: '#FFFFFF',
      borderWidth: 24,
      gap: 16,
      logoText: '🎓 Class of 2026 🎓',
      tagline: 'Glannard Pixel • Next Chapter',
      decoration: 'none'
    })
  },
  {
    id: 'friendship-pink',
    name: 'Besties Pink',
    category: 'Friendship',
    previewImage: '/frames/friendship-pink.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FBCFE8',
      textColor: '#9D174D',
      borderWidth: 24,
      gap: 16,
      logoText: '💖 Best Friends Forever ✨',
      tagline: 'Glannard Pixel • Snap. Smile. Remember.',
      decoration: 'none'
    })
  },
  {
    id: 'couple-red',
    name: 'Sweethearts Red',
    category: 'Couple',
    previewImage: '/frames/couple-red.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FECACA',
      textColor: '#991B1B',
      borderWidth: 24,
      gap: 16,
      logoText: '🌹 Together Always ❤️',
      tagline: 'Glannard Pixel • Captured Love',
      decoration: 'none'
    })
  },
  {
    id: 'seasonal-winter',
    name: 'Cozy Winter Blue',
    category: 'Seasonal',
    previewImage: '/frames/seasonal-winter.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#E0F2FE',
      textColor: '#0369A1',
      borderWidth: 24,
      gap: 16,
      logoText: '❄️ Cozy Winter Magic ⛄',
      tagline: 'Glannard Pixel • Warm Memories',
      decoration: 'none'
    })
  },
  {
    id: 'classic-white-vertical-3',
    name: 'Classic White 3-Shot',
    category: 'Classic',
    previewImage: '/frames/classic-white-vertical-3.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFFFFF',
      textColor: '#B5945B',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Captured Memories',
      decoration: 'none',
      layout: 'horizontal-3',
      backgroundTheme: 'classic'
    })
  },
  {
    id: 'classic-white-horizontal-2x2',
    name: 'Classic White 2x2',
    category: 'Classic',
    previewImage: '/frames/classic-white-horizontal-2x2.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFFFFF',
      textColor: '#B5945B',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Captured Memories',
      decoration: 'none',
      layout: 'horizontal-2x2',
      backgroundTheme: 'classic'
    })
  },
  {
    id: 'picnic-otter-vertical-4',
    name: 'Picnic Otter Strip',
    category: 'Friendship',
    previewImage: '/frames/picnic-otter-vertical-4.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFFDF6',
      textColor: '#5C4033',
      borderWidth: 24,
      gap: 16,
      logoText: 'Glannard Pixel',
      tagline: 'Friendship Edition',
      decoration: 'none',
      layout: 'vertical-4',
      backgroundTheme: 'picnic'
    })
  },
  {
    id: 'picnic-otter-horizontal-2x2',
    name: 'Picnic Otter Grid',
    category: 'Friendship',
    previewImage: '/frames/picnic-otter-horizontal-2x2.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFFDF6',
      textColor: '#5C4033',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Friendship Edition',
      decoration: 'none',
      layout: 'horizontal-2x2',
      backgroundTheme: 'picnic'
    })
  },
  {
    id: 'beach-otter-vertical-4',
    name: 'Beach Otter Strip',
    category: 'Seasonal',
    previewImage: '/frames/beach-otter-vertical-4.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#E0F2FE',
      textColor: '#0369A1',
      borderWidth: 24,
      gap: 16,
      logoText: 'Glannard Pixel',
      tagline: 'Summer Edition',
      decoration: 'none',
      layout: 'vertical-4',
      backgroundTheme: 'beach'
    })
  },
  {
    id: 'beach-otter-horizontal-2x2',
    name: 'Beach Otter Grid',
    category: 'Seasonal',
    previewImage: '/frames/beach-otter-horizontal-2x2.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#E0F2FE',
      textColor: '#0369A1',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Summer Edition',
      decoration: 'none',
      layout: 'horizontal-2x2',
      backgroundTheme: 'beach'
    })
  },
  {
    id: 'cotton-candy-check',
    name: 'Cotton Candy Check',
    category: 'Friendship',
    previewImage: '/frames/cotton-candy-check.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FFFFFF',
      textColor: '#8B80F9',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Plaid Edition',
      decoration: 'none',
      layout: 'staggered-horizontal-2x2',
      backgroundTheme: 'cotton-candy'
    })
  },
  {
    id: 'brown-polka-dot',
    name: 'Brown Polka Dot',
    category: 'Classic',
    previewImage: '/frames/brown-polka-dot.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#3E2718',
      textColor: '#FBCFE8',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Polka Dot Edition',
      decoration: 'none',
      layout: 'horizontal-2x2',
      backgroundTheme: 'polka-dot'
    })
  },
  {
    id: 'film-dark-staggered',
    name: 'Retro Film Dark',
    category: 'Minimalist',
    previewImage: '/frames/film-dark-staggered.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#18181B',
      textColor: '#FFFFFF',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Happy Day',
      decoration: 'none',
      layout: 'staggered-vertical-4',
      backgroundTheme: 'film-dark'
    })
  },
  {
    id: 'film-light-staggered',
    name: 'Retro Film Light',
    category: 'Minimalist',
    previewImage: '/frames/film-light-staggered.png',
    overlayImage: JSON.stringify({
      backgroundColor: '#FDFDFD',
      textColor: '#18181B',
      borderWidth: 40,
      gap: 24,
      logoText: 'Glannard Pixel',
      tagline: 'Happy Day',
      decoration: 'none',
      layout: 'staggered-vertical-4',
      backgroundTheme: 'film-light'
    })
  }
];

async function main() {
  console.log('Starting seed process...');
  
  for (const frame of defaultFrames) {
    await prisma.frame.upsert({
      where: { id: frame.id },
      update: frame,
      create: frame
    });
  }

  console.log('Successfully seeded database with default frames!');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
