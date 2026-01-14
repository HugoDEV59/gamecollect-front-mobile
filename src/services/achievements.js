// Service de gestion des défis et trophées
import { ApplicationSettings } from '@nativescript/core';

// 🎯 DÉFIS DISPONIBLES
export const CHALLENGES = [
  {
    id: 'first_game',
    title: '🎮 Premier Jeu',
    description: 'Ajoute ton premier jeu à ta collection',
    target: 1,
    type: 'collection',
    trophy: 'rookie',
    xp: 10
  },
  {
    id: 'collector_10',
    title: '📚 Collectionneur',
    description: 'Possède 10 jeux dans ta collection',
    target: 10,
    type: 'collection',
    trophy: 'collector',
    xp: 50
  },
  {
    id: 'collector_50',
    title: '🏆 Grand Collectionneur',
    description: 'Possède 50 jeux dans ta collection',
    target: 50,
    type: 'collection',
    trophy: 'master_collector',
    xp: 200
  },
  {
    id: 'first_review',
    title: '⭐ Premier Avis',
    description: 'Publie ton premier avis sur un jeu',
    target: 1,
    type: 'reviews',
    trophy: 'critic',
    xp: 15
  },
  {
    id: 'reviewer_10',
    title: '✍️ Critique',
    description: 'Publie 10 avis',
    target: 10,
    type: 'reviews',
    trophy: 'expert_critic',
    xp: 75
  },
  {
    id: 'reviewer_50',
    title: '📝 Expert',
    description: 'Publie 50 avis',
    target: 50,
    type: 'reviews',
    trophy: 'master_critic',
    xp: 300
  },
  {
    id: 'perfect_score',
    title: '💯 Perfectionniste',
    description: 'Donne une note de 5/5 à un jeu',
    target: 1,
    type: 'perfect_rating',
    trophy: 'perfectionist',
    xp: 20
  },
  {
    id: 'member_7',
    title: '📅 Fidèle',
    description: 'Membre depuis 7 jours',
    target: 7,
    type: 'membership',
    trophy: 'loyal',
    xp: 30
  },
  {
    id: 'member_30',
    title: '🎂 Vétéran',
    description: 'Membre depuis 30 jours',
    target: 30,
    type: 'membership',
    trophy: 'veteran',
    xp: 100
  },
  {
    id: 'diverse_platforms',
    title: '🎯 Polyvalent',
    description: 'Possède des jeux sur 3 plateformes différentes',
    target: 3,
    type: 'platforms',
    trophy: 'versatile',
    xp: 40
  }
];

// 🏆 TROPHÉES DISPONIBLES
export const TROPHIES = {
  rookie: {
    id: 'rookie',
    name: 'Débutant',
    emoji: '🎮',
    description: 'Premier jeu ajouté',
    rarity: 'common'
  },
  collector: {
    id: 'collector',
    name: 'Collectionneur',
    emoji: '📚',
    description: '10 jeux dans la collection',
    rarity: 'rare'
  },
  master_collector: {
    id: 'master_collector',
    name: 'Maître Collectionneur',
    emoji: '🏆',
    description: '50 jeux dans la collection',
    rarity: 'legendary'
  },
  critic: {
    id: 'critic',
    name: 'Critique',
    emoji: '⭐',
    description: 'Premier avis publié',
    rarity: 'common'
  },
  expert_critic: {
    id: 'expert_critic',
    name: 'Critique Expert',
    emoji: '✍️',
    description: '10 avis publiés',
    rarity: 'rare'
  },
  master_critic: {
    id: 'master_critic',
    name: 'Maître Critique',
    emoji: '📝',
    description: '50 avis publiés',
    rarity: 'legendary'
  },
  perfectionist: {
    id: 'perfectionist',
    name: 'Perfectionniste',
    emoji: '💯',
    description: 'Note parfaite donnée',
    rarity: 'rare'
  },
  loyal: {
    id: 'loyal',
    name: 'Fidèle',
    emoji: '📅',
    description: 'Membre depuis 7 jours',
    rarity: 'common'
  },
  veteran: {
    id: 'veteran',
    name: 'Vétéran',
    emoji: '🎂',
    description: 'Membre depuis 30 jours',
    rarity: 'rare'
  },
  versatile: {
    id: 'versatile',
    name: 'Polyvalent',
    emoji: '🎯',
    description: 'Jeux sur 3 plateformes',
    rarity: 'rare'
  }
};

// 📊 Calculer la progression d'un défi
export function calculateChallengeProgress(challenge, stats) {
  let current = 0;
  
  switch (challenge.type) {
    case 'collection':
      current = stats.totalGames || 0;
      break;
    case 'reviews':
      current = stats.totalReviews || 0;
      break;
    case 'perfect_rating':
      current = stats.perfectRatings || 0;
      break;
    case 'membership':
      current = stats.memberDays || 0;
      break;
    case 'platforms':
      current = stats.uniquePlatforms || 0;
      break;
  }
  
  const progress = Math.min((current / challenge.target) * 100, 100);
  const completed = current >= challenge.target;
  
  return {
    current,
    target: challenge.target,
    progress,
    completed
  };
}

// 🏆 Obtenir les trophées débloqués
export function getUnlockedTrophies() {
  const saved = ApplicationSettings.getString('unlockedTrophies', '[]');
  return JSON.parse(saved);
}

// 🔓 Débloquer un trophée
export function unlockTrophy(trophyId) {
  const unlocked = getUnlockedTrophies();
  
  if (!unlocked.includes(trophyId)) {
    unlocked.push(trophyId);
    ApplicationSettings.setString('unlockedTrophies', JSON.stringify(unlocked));
    return true; // Nouveau trophée
  }
  
  return false; // Déjà débloqué
}

// ✅ Vérifier et débloquer les trophées automatiquement
export function checkAndUnlockTrophies(stats) {
  const newTrophies = [];
  
  CHALLENGES.forEach(challenge => {
    const progress = calculateChallengeProgress(challenge, stats);
    
    if (progress.completed) {
      const isNew = unlockTrophy(challenge.trophy);
      if (isNew) {
        newTrophies.push({
          challenge,
          trophy: TROPHIES[challenge.trophy]
        });
      }
    }
  });
  
  return newTrophies;
}

// 📈 Calculer les stats pour les défis
export function calculateStats(userDetails, myCollection, myReviews, allGames) {
  // Calculer les jours de membre
  const memberDays = userDetails.dateCreation || userDetails.DateCreation
    ? Math.floor((new Date() - new Date(userDetails.dateCreation || userDetails.DateCreation)) / (1000 * 60 * 60 * 24))
    : 0;
  
  // Compter les notes parfaites (5/5)
  const perfectRatings = myReviews.filter(r => (r.note || r.Note) === 5).length;
  
  // Compter les plateformes uniques
  const platforms = new Set();
  if (myCollection && myCollection.length > 0 && allGames) {
    const gamesMap = new Map();
    allGames.forEach(g => gamesMap.set(g.gameId || g.GameId, g));
    
    myCollection.forEach(ug => {
      const game = gamesMap.get(ug.gameId);
      if (game) {
        platforms.add(game.plateforme || game.Plateforme);
      }
    });
  }
  
  return {
    totalGames: myCollection ? myCollection.length : 0,
    totalReviews: myReviews ? myReviews.length : 0,
    perfectRatings,
    memberDays,
    uniquePlatforms: platforms.size
  };
}

// 🎉 Obtenir le nombre total de trophées
export function getTrophyStats() {
  const unlocked = getUnlockedTrophies();
  const total = Object.keys(TROPHIES).length;
  
  return {
    unlocked: unlocked.length,
    total,
    percentage: Math.round((unlocked.length / total) * 100)
  };
}


