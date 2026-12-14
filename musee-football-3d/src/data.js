const imageBase = './images/';

export const rooms = [
	{ id: 'stadiums', index: '01', label: 'Les grands stades', short: 'Stades', description: 'Les arènes où bat le cœur du jeu.', accent: '#e5b968', position: [0, -27], rotation: 0 },
	{ id: 'players', index: '02', label: 'Les visages du jeu', short: 'Joueurs', description: 'Les talents qui portent les couleurs du Maroc.', accent: '#ef7868', position: [25, -9], rotation: -1.22 },
	{ id: 'clubs', index: '03', label: 'Les couleurs des clubs', short: 'Clubs', description: 'Des blasons, des villes, des générations.', accent: '#52bd88', position: [25, 9], rotation: -1.92 },
	{ id: 'trophies', index: '04', label: 'Le salon des trophées', short: 'Trophées', description: 'Les victoires qui ont écrit l’histoire.', accent: '#e5b968', position: [0, 27], rotation: Math.PI },
	{ id: 'history', index: '05', label: 'Le temps des exploits', short: 'Histoire', description: 'Des dates gravées dans la mémoire collective.', accent: '#78bbdc', position: [-25, 9], rotation: 1.92 }
];

export const collections = {
	stadiums: {
		title: 'Les grands stades',
		intro: 'Des tribunes de Casablanca aux nouvelles arènes du royaume, chaque stade garde la mémoire de ses grandes soirées.',
		items: [
			{
				id: 'mohammed-v', name: 'Stade Mohammed-V', kicker: 'Casablanca · depuis 1955', image: `${imageBase}stade-mohammed-v.png`,
				alt: 'Vue aérienne du stade Mohammed-V de Casablanca et de sa piste bleue',
				story: 'Inaugurée en 1955, cette enceinte emblématique de Casablanca accueille les grandes rencontres du Wydad, du Raja et du football national.',
				facts: [['Capacité indicative', '≈ 45 000 places'], ['Ville', 'Casablanca'], ['Repère', 'Stade historique du royaume']],
				model: 'stadium', source: { label: 'Complexe sportif Mohammed-V', url: 'https://fr.wikipedia.org/wiki/Stade_Mohammed-V' },
				photoCredit: 'Photo fournie pour le projet'
			},
			{
				id: 'ibn-batouta', name: 'Grand Stade de Tanger', kicker: 'Tanger · inauguré en 2011', image: `${imageBase}stade-ibn-batouta.png`,
				alt: 'Grand Stade de Tanger illuminé en rouge, vert et blanc pendant la nuit',
				story: 'Au nord du royaume, le stade Ibn-Batouta a changé d’échelle avec sa rénovation et accueille désormais de grandes rencontres nationales et internationales.',
				facts: [['Capacité indicative', '≈ 75 000 places après rénovation'], ['Ville', 'Tanger'], ['Repère', 'Inauguré en 2011']],
				model: 'stadium', source: { label: 'Stade Ibn-Batouta', url: 'https://fr.wikipedia.org/wiki/Stade_Ibn-Batouta' },
				photoCredit: 'Photo fournie pour le projet'
			},
			{
				id: 'moulay-abdellah', name: 'Complexe Moulay-Abdellah', kicker: 'Rabat · nouvelle enceinte', image: `${imageBase}stade-moulay-abdellah.png`,
				alt: 'Complexe Moulay-Abdellah de Rabat illuminé aux couleurs du Maroc',
				story: 'Le complexe de la capitale est une scène majeure pour les Lions de l’Atlas et les compétitions continentales. Sa nouvelle enceinte a été inaugurée en 2025.',
				facts: [['Capacité indicative', '≈ 69 000 places'], ['Ville', 'Rabat'], ['Repère', 'Nouvelle enceinte inaugurée en 2025']],
				model: 'stadium', source: { label: 'Complexe sportif Prince Moulay-Abdellah', url: 'https://fr.wikipedia.org/wiki/Complexe_sportif_Prince_Moulay-Abdellah' },
				photoCredit: 'Photo fournie pour le projet'
			},
			{
				id: 'fes', name: 'Complexe sportif de Fès', kicker: 'Fès · inauguré en 2007', image: `${imageBase}stade-de-fes.png`,
				alt: 'Complexe sportif de Fès et sa toiture blanche caractéristique',
				story: 'Avec son enveloppe blanche et ses tribunes protégées, le stade de Fès est un équipement majeur de la région et le terrain du Maghreb de Fès.',
				facts: [['Capacité indicative', '≈ 45 000 places'], ['Ville', 'Fès'], ['Repère', 'Inauguré en 2007']],
				model: 'stadium', source: { label: 'Complexe sportif de Fès', url: 'https://fr.wikipedia.org/wiki/Complexe_sportif_de_F%C3%A8s' },
				photoCredit: 'Photo fournie pour le projet'
			},
			{
				id: 'adrar', name: 'Grand Stade Adrar', kicker: 'Agadir · inauguré en 2013', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Adrar_Stadium_Agadir%2C_2013.jpg/960px-Adrar_Stadium_Agadir%2C_2013.jpg',
				alt: 'Le Grand Stade Adrar à Agadir',
				story: 'Ouvert en 2013, le stade Adrar a accueilli des rencontres internationales et des matchs de la Coupe du monde des clubs.',
				facts: [['Capacité indicative', '≈ 45 000 places'], ['Ville', 'Agadir'], ['Repère', 'Coupe du monde des clubs 2013']],
				model: 'stadium', source: { label: 'Grand Stade d’Agadir', url: 'https://fr.wikipedia.org/wiki/Grand_Stade_d%27Agadir' },
				photoCredit: 'Cltjames · Wikimedia Commons · CC0',
				creditUrl: 'https://commons.wikimedia.org/wiki/File:Adrar_Stadium_Agadir,_2013.jpg'
			}
		]
	},
	players: {
		title: 'Les visages du jeu',
		intro: 'Des capitaines historiques aux talents de la nouvelle génération, des parcours singuliers ont fait rayonner le maillot marocain.',
		items: [
			{
				id: 'ahmed-faras', name: 'Ahmed Faras', kicker: 'Lions de l’Atlas · génération 1970', image: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Ahmed_Faras%2C_Le360_-_Jun_10%2C_2019.jpg',
				alt: 'Ahmed Faras, légende du football marocain',
				story: 'Avant-centre et capitaine de la sélection, Ahmed Faras a conduit le Maroc vers son premier sacre continental en 1976. Il a reçu le Ballon d’or africain en 1975.',
				facts: [['Statistique', '36 buts avec la sélection'], ['Distinction', 'Ballon d’or africain · 1975'], ['Club marquant', 'Chabab Mohammédia'], ['Exploit', 'Champion d’Afrique · 1976']],
				model: 'player', source: { label: 'Fichier photo · Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Ahmed_Faras,_Le360_-_Jun_10,_2019.jpg' },
				photoCredit: 'Le360 · CC BY 3.0', creditUrl: 'https://creativecommons.org/licenses/by/3.0/'
			},
			{
				id: 'hakim-ziyech', name: 'Hakim Ziyech', kicker: 'Lions de l’Atlas · milieu offensif', image: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Hakim_Ziyech_2021.jpg',
				alt: 'Hakim Ziyech avec Chelsea pendant un match de Ligue des champions en 2021',
				story: 'Créateur gaucher, Hakim Ziyech s’est illustré par sa qualité de passe et de frappe. Il a pris part au parcours du Maroc jusqu’aux demi-finales du Mondial 2022.',
				facts: [['Poste', 'Milieu offensif'], ['Clubs marquants', 'Ajax · Chelsea · Wydad'], ['Repère', 'Demi-finaliste du Mondial · 2022']],
				model: 'player', source: { label: 'Fichier photo · Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Hakim_Ziyech_2021.jpg' },
				photoCredit: 'Кирилл Венедиктов · CC BY-SA 3.0', creditUrl: 'https://creativecommons.org/licenses/by-sa/3.0/'
			},
			{
				id: 'achraf-hakimi', name: 'Achraf Hakimi', kicker: 'Lions de l’Atlas · défenseur', image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Achraf_Hakimi_2024.jpg/960px-Achraf_Hakimi_2024.jpg',
				alt: 'Achraf Hakimi après un match du Maroc aux Jeux olympiques de Paris 2024',
				story: 'Formé au Real Madrid, Achraf Hakimi est devenu l’un des défenseurs marocains les plus reconnus. Sa génération a atteint le dernier carré de la Coupe du monde 2022.',
				facts: [['Poste', 'Latéral droit'], ['Club', 'Paris Saint-Germain'], ['Repère', 'Demi-finaliste du Mondial · 2022']],
				model: 'player', source: { label: 'Fichier photo · Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Achraf_Hakimi_2024.jpg' },
				photoCredit: 'MFonzatti · CC BY-SA 4.0', creditUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
			},
			{
				id: 'medhi-benatia', name: 'Medhi Benatia', kicker: 'Lions de l’Atlas · défenseur central', image: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Icc-16_43826041182_o_%2850121710307%29_-_Medhi_Benatia_%28cropped%29.jpg',
				alt: 'Medhi Benatia pendant un match avec la Juventus',
				story: 'Capitaine des Lions de l’Atlas, Medhi Benatia a marqué la sélection par son leadership et une carrière dans plusieurs grands clubs européens.',
				facts: [['Poste', 'Défenseur central'], ['Clubs marquants', 'AS Roma · Bayern Munich · Juventus'], ['Repère', 'Capitaine du Maroc au Mondial 2018']],
				model: 'player', source: { label: 'Fichier photo · Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Icc-16_43826041182_o_(50121710307)_-_Medhi_Benatia_(cropped).jpg' },
				photoCredit: 'All-Pro Reels · CC BY-SA 2.0', creditUrl: 'https://creativecommons.org/licenses/by-sa/2.0/'
			},
			{
				id: 'yassir-zabiri', name: 'Yassir Zabiri', kicker: 'Lionceau de l’Atlas · attaquant', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Yassir_Zabiri_%28cropped%29.jpg/960px-Yassir_Zabiri_%28cropped%29.jpg',
				alt: 'Yassir Zabiri avec la sélection marocaine',
				story: 'Attaquant des Lionceaux de l’Atlas, Yassir Zabiri a inscrit un doublé en finale contre l’Argentine et contribué au premier titre mondial U20 du Maroc en 2025.',
				facts: [['Sélection', 'Maroc U20'], ['Statistique', '2 buts en finale · 2025'], ['Titre', 'Coupe du monde U20']],
				model: 'player', source: { label: 'Fichier photo · Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Yassir_Zabiri_(cropped).jpg' },
				photoCredit: 'Abdelali Bentarki · CC BY 4.0', creditUrl: 'https://creativecommons.org/licenses/by/4.0/'
			},
			{
				id: 'soufiane-el-mesrar', name: 'Soufiane El Mesrar', kicker: 'Lions de l’Atlas · capitaine de futsal', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Soufiane_El_Mesrar.jpg/960px-Soufiane_El_Mesrar.jpg',
				alt: 'Soufiane El Mesrar, capitaine de la sélection marocaine de futsal',
				story: 'Capitaine du Maroc, Soufiane El Mesrar incarne la réussite d’une sélection de futsal devenue une référence continentale.',
				facts: [['Discipline', 'Futsal'], ['Sélection', 'Capitaine du Maroc'], ['Palmarès', 'Champions d’Afrique · 2016, 2020, 2024']],
				model: 'player', source: { label: 'Fichier photo · Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Soufiane_El_Mesrar.jpg' },
				photoCredit: 'Abdelali Bentarki · CC BY-SA 4.0', creditUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
			}
		]
	},
	clubs: {
		title: 'Les couleurs des clubs',
		intro: 'Les derbies, les blasons et les titres continentaux racontent la ferveur des villes marocaines.',
		items: [
			{ id: 'wydad', name: 'Wydad Athletic Club', kicker: 'Casablanca · fondé en 1937', image: `${imageBase}club-wydad.png`, alt: 'Emblème du Wydad Athletic Club', story: 'Club historique de Casablanca, le Wydad a remporté plusieurs titres nationaux et trois Ligues des champions de la CAF.', facts: [['Ville', 'Casablanca'], ['Création', '1937'], ['CAF Champions League', '1992 · 2017 · 2022']], model: 'crest', color: '#c82832', photoCredit: 'Blason fourni par l’utilisateur', source: { label: 'Wydad Athletic Club', url: 'https://www.wac.ma/' } },
			{ id: 'raja', name: 'Raja Club Athletic', kicker: 'Casablanca · fondé en 1949', image: `${imageBase}club-raja.png`, alt: 'Emblème du Raja Club Athletic', story: 'Né dans les quartiers populaires de Casablanca, le Raja est connu pour sa ferveur et son palmarès continental.', facts: [['Ville', 'Casablanca'], ['Création', '1949'], ['CAF Champions League', '1989 · 1997 · 1999']], model: 'crest', color: '#128b55', photoCredit: 'Blason fourni par l’utilisateur', source: { label: 'Raja Club Athletic', url: 'https://www.rajaclubathletic.ma/' } },
			{ id: 'as-far', name: 'AS FAR', kicker: 'Rabat · fondé en 1958', image: `${imageBase}club-as-far.png`, alt: 'Emblème de l’Association sportive des Forces armées royales', story: 'L’Association sportive des Forces armées royales a marqué l’histoire du football marocain et africain, notamment avec son sacre continental de 1985.', facts: [['Ville', 'Rabat'], ['Création', '1958'], ['CAF Champions League', 'Vainqueur · 1985']], model: 'crest', color: '#173f72', photoCredit: 'Blason fourni par l’utilisateur' },
			{ id: 'dhj', name: 'Difaâ Hassani d’El Jadida', kicker: 'El Jadida · fondé en 1956', image: `${imageBase}club-dhj.png`, alt: 'Emblème du Difaâ Hassani d’El Jadida', story: 'Club historique d’El Jadida, le DHJ a remporté la Coupe du Trône en 2013 et 2017.', facts: [['Ville', 'El Jadida'], ['Création', '1956'], ['Coupe du Trône', 'Vainqueur · 2013 · 2017']], model: 'crest', color: '#087443', photoCredit: 'Blason fourni par l’utilisateur' },
			{ id: 'mas', name: 'Maghreb de Fès', kicker: 'Fès · fondé en 1946', image: `${imageBase}club-mas.png`, alt: 'Emblème du Maghreb Association Sportive de Fès', story: 'Le Maghreb Association Sportive de Fès, dit MAS, est un club emblématique de la ville impériale. Il a remporté la Coupe de la confédération de la CAF en 2011.', facts: [['Ville', 'Fès'], ['Création', '1946'], ['Coupe de la confédération', 'Vainqueur · 2011']], model: 'crest', color: '#1e4b85', photoCredit: 'Blason fourni par l’utilisateur' },
			{ id: 'irt', name: 'Ittihad Riadi de Tanger', kicker: 'Tanger · les couleurs du Nord', image: `${imageBase}club-irt.png`, alt: 'Emblème de l’Ittihad Riadi de Tanger', story: 'L’Ittihad Riadi de Tanger, ou IRT, a remporté le championnat marocain en 2018, un titre historique pour le club et la ville.', facts: [['Ville', 'Tanger'], ['Championnat du Maroc', 'Vainqueur · 2018']], model: 'crest', color: '#342956', photoCredit: 'Blason fourni par l’utilisateur' }
		]
	},
	trophies: {
		title: 'Le salon des trophées',
		intro: 'Ces coupes célèbrent des générations de joueurs, d’entraîneurs et de supporters.',
		items: [
			{ id: 'can-1976', name: 'Coupe d’Afrique des nations', kicker: 'Éthiopie · 1976', image: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Coppa_Africa.svg', alt: 'Trophée de la Coupe d’Afrique des nations', story: 'En remportant la CAN 1976, le Maroc a décroché son premier titre continental chez les seniors. Le tournoi s’est conclu par un mini-championnat final.', facts: [['Année', '1976'], ['Équipe', 'Sélection A'], ['Lieu', 'Éthiopie']], model: 'trophy', source: { label: 'CAF · Coupe d’Afrique des nations', url: 'https://www.cafonline.com/caf-africa-cup-of-nations/' }, photoCredit: 'Luigi Chiesa · CC BY-SA 3.0', creditUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
			{ id: 'fifa-u20-2025', name: 'Coupe du monde U20', kicker: 'Chili · 2025', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Yassir_Zabiri_%28cropped%29.jpg/960px-Yassir_Zabiri_%28cropped%29.jpg', alt: 'Yassir Zabiri célébrant le sacre mondial U20 du Maroc', story: 'Le Maroc a remporté la Coupe du monde U20 au Chili en battant l’Argentine 2–0 en finale. Yassir Zabiri a inscrit les deux buts.', facts: [['Finale', 'Maroc 2–0 Argentine'], ['Année', '2025'], ['Exploit', 'Premier titre mondial FIFA d’une sélection marocaine']], model: 'trophy', source: { label: 'Compte rendu officiel · FIFA', url: 'https://www.fifa.com/en/tournaments/mens/u20worldcup/chile-2025/articles/morocco-argentina-final-report-2-0' }, photoCredit: 'Abdelali Bentarki · CC BY 4.0', creditUrl: 'https://creativecommons.org/licenses/by/4.0/' },
			{ id: 'afcon-u23-2023', name: 'CAN U23', kicker: 'Rabat · 2023', image: '', alt: 'Coupe illustrée de la Coupe d’Afrique des nations U23', story: 'Pays hôte de la compétition, le Maroc a remporté la CAN U23 2023 en battant l’Égypte en finale après prolongation.', facts: [['Finale', 'Maroc 2–1 Égypte'], ['Année', '2023'], ['Conséquence', 'Qualification aux Jeux olympiques de Paris']], model: 'trophy', source: { label: 'Confédération africaine de football', url: 'https://www.cafonline.com/' }, photoCredit: 'Illustration 3D créée pour le musée' },
			{ id: 'chan', name: 'Championnat d’Afrique des nations', kicker: 'Sélection A’ · 2018, 2020, 2024', image: '', alt: 'Coupe illustrée du Championnat d’Afrique des nations', story: 'Le Maroc a remporté trois éditions du CHAN, compétition continentale réservée aux joueurs évoluant dans les championnats nationaux.', facts: [['Éditions remportées', '2018 · 2020 · 2024'], ['Équipe', 'Sélection A’'], ['Organisateur', 'CAF']], model: 'trophy', source: { label: 'Confédération africaine de football', url: 'https://www.cafonline.com/' }, photoCredit: 'Illustration 3D créée pour le musée' },
			{ id: 'caf-champions', name: 'Ligue des champions de la CAF', kicker: 'Les clubs marocains au sommet', image: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/CAF_Champions_League_Trophy.svg', alt: 'Trophée de la Ligue des champions de la CAF', story: 'Wydad, Raja et AS FAR ont remporté la plus prestigieuse compétition de clubs d’Afrique, à différentes époques.', facts: [['Wydad', '1992 · 2017 · 2022'], ['Raja', '1989 · 1997 · 1999'], ['AS FAR', '1985']], model: 'trophy', source: { label: 'Confédération africaine de football', url: 'https://www.cafonline.com/' }, photoCredit: 'Mess · CC BY-SA 3.0', creditUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' }
		]
	}
};

export const timeline = [
	{ year: '1970', title: 'Premier Mondial', text: 'Le Maroc dispute sa première Coupe du monde, au Mexique, et tient la Bulgarie en échec.', image: '', source: { label: 'FIFA · Histoire de la Coupe du monde', url: 'https://www.fifa.com/en/tournaments/mens/worldcup' } },
	{ year: '1976', title: 'Le premier sacre continental', text: 'Les Lions de l’Atlas remportent la Coupe d’Afrique des nations en Éthiopie.', image: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Ahmed_Faras%2C_Le360_-_Jun_10%2C_2019.jpg', source: { label: 'CAF · Coupe d’Afrique des nations', url: 'https://www.cafonline.com/caf-africa-cup-of-nations/' } },
	{ year: '1986', title: 'Une première pour l’Afrique', text: 'Le Maroc devient la première sélection africaine à atteindre les huitièmes de finale d’une Coupe du monde.', image: '', source: { label: 'FIFA · Histoire de la Coupe du monde', url: 'https://www.fifa.com/en/tournaments/mens/worldcup' } },
	{ year: '2004', title: 'Finalistes de la CAN', text: 'Le Maroc atteint la finale de la Coupe d’Afrique des nations en Tunisie.', image: '', source: { label: 'CAF · Coupe d’Afrique des nations', url: 'https://www.cafonline.com/caf-africa-cup-of-nations/' } },
	{ year: '2022', title: 'Le dernier carré', text: 'Au Qatar, le Maroc devient la première équipe africaine à atteindre les demi-finales du Mondial.', image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Achraf_Hakimi_2024.jpg/960px-Achraf_Hakimi_2024.jpg', source: { label: 'FIFA · Parcours historique du Maroc', url: 'https://www.fifa.com/en/tournaments/mens/worldcup/2022/articles/morocco-first-african-team-semi-finals' } },
	{ year: '2023', title: 'Les Lionceaux U23 champions', text: 'Le Maroc remporte la CAN U23 à domicile et se qualifie pour les Jeux olympiques de Paris.', image: '', source: { label: 'CAF', url: 'https://www.cafonline.com/' } },
	{ year: '2024', title: 'Le bronze olympique', text: 'La sélection olympique marocaine termine troisième du tournoi de football des Jeux de Paris.', image: '', source: { label: 'Comité international olympique', url: 'https://olympics.com/en/olympic-games/paris-2024/results/football/men' } },
	{ year: '2025', title: 'Champions du monde U20', text: 'Au Chili, le Maroc s’impose 2–0 face à l’Argentine en finale de la Coupe du monde U20.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Yassir_Zabiri_%28cropped%29.jpg/960px-Yassir_Zabiri_%28cropped%29.jpg', source: { label: 'FIFA · Compte rendu de la finale', url: 'https://www.fifa.com/en/tournaments/mens/u20worldcup/chile-2025/articles/morocco-argentina-final-report-2-0' } }
];

export function getRoomItems(roomId) {
	if (roomId === 'history') {
		return timeline.map((moment) => ({
			...moment,
			id: `history-${moment.year}`,
			name: moment.title,
			kicker: moment.year,
			story: moment.text,
			facts: [['Année', moment.year], ['Repère', 'Histoire du football marocain']],
			model: 'timeline',
			alt: `Repère historique ${moment.year} : ${moment.title}`
		}));
	}
	return collections[roomId]?.items ?? [];
}
