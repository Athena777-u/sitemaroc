(() => {
	"use strict";

	const corpus = window.MAROC_SITE_KNOWLEDGE;
	if (!Array.isArray(corpus) || corpus.length === 0) {
		throw new Error("Le contenu local de l’assistant est introuvable.");
	}

	const stopWords = new Set(("alors au aucun aucune aussi autre avant avec avoir bon car ce cela ces ceux chaque comme comment dans des du dedans dehors depuis devrait donc dos droite debut elle elles en encore essai est et eu fait faites fois font force haut hors ici il ils je juste la lequel leur là ma maintenant mais mes mine moins mon mot même ni nom non nos notre nous nouveaux ou où par parce pas peut peux plupart pour pourquoi quand que quel quelle quelles quels qui sa sans ses seulement si sien son sont sous soyez sujet sur ta tandis tellement tels tes ton tous tout trop très tu un une vos votre vous y").split(" "));
	const synonyms = {
		specialite: ["plat", "cuisine", "tradition"],
		specialites: ["plat", "cuisine", "tradition"],
		recette: ["cuisine", "plat"],
		recettes: ["cuisine", "plat"],
		nourriture: ["cuisine", "plat", "repas"],
		manger: ["cuisine", "plat", "repas"],
		monument: ["patrimoine", "architecture"],
		monuments: ["patrimoine", "architecture"],
		tifinagh: ["tifinaghe", "amazighe"],
		amazigh: ["amazighe", "tifinaghe"],
		amazighe: ["tifinaghe"],
		chant: ["chants", "musique"],
		danse: ["danse", "ahidous", "ahwach"],
		sahara: ["saharien", "sahraoui", "sud"]
	};

	function tokenize(value) {
		return String(value)
			.toLocaleLowerCase("fr")
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.replace(/œ/g, "oe")
			.replace(/æ/g, "ae")
			.split(/[^\p{L}\p{N}]+/u)
			.filter(word => word.length > 2 && !stopWords.has(word));
	}

	function tokensMatch(left, right) {
		if (left === right) return 2;
		if (left.length > 4 && right.length > 4 && (left.startsWith(right) || right.startsWith(left))) return 1;
		return 0;
	}

	const documentFrequency = new Map();
	corpus.forEach(entry => {
		const uniqueTokens = new Set(tokenize(`${entry.page} ${entry.heading} ${entry.text}`));
		uniqueTokens.forEach(token => documentFrequency.set(token, (documentFrequency.get(token) || 0) + 1));
	});

	function search(query) {
		const queryTokens = [...new Set(tokenize(query))];
		if (queryTokens.length === 0) return [];

		const ranked = corpus.map(entry => {
			const entryTokens = tokenize(`${entry.page} ${entry.heading} ${entry.text}`);
			let score = 0;
			let matchedTerms = 0;

			queryTokens.forEach(term => {
				const directMatch = entryTokens.reduce((best, token) => Math.max(best, tokensMatch(term, token)), 0);
				if (directMatch) {
					const frequency = documentFrequency.get(term) || 0;
					score += directMatch * (1 + Math.log1p(corpus.length / (frequency + 1)));
					matchedTerms += 1;
					return;
				}

				const aliases = synonyms[term] || [];
				const aliasMatch = aliases.some(alias => entryTokens.some(token => tokensMatch(alias, token)));
				if (aliasMatch) {
					score += 0.8;
					matchedTerms += 1;
				}
			});

			return { entry, score, matchedTerms };
		}).filter(result => result.score > 0 && (queryTokens.length < 3 || result.matchedTerms > 1));

		ranked.sort((left, right) => right.score - left.score || right.matchedTerms - left.matchedTerms);

		const unique = [];
		const seen = new Set();
		for (const result of ranked) {
			const key = `${result.entry.href}|${result.entry.heading}|${result.entry.text}`;
			if (seen.has(key)) continue;
			seen.add(key);
			unique.push(result.entry);
			if (unique.length === 3) break;
		}
		return unique;
	}

	const host = document.createElement("div");
	host.className = "site-assistant";
	host.innerHTML = `
		<button class="site-assistant__toggle" type="button" aria-expanded="false" aria-controls="site-assistant-panel">
			<span class="site-assistant__symbol" aria-hidden="true">✧</span>
			<span>Assistant IA</span>
		</button>
		<section class="site-assistant__panel" id="site-assistant-panel" role="dialog" aria-modal="false" aria-labelledby="site-assistant-title" hidden>
			<header class="site-assistant__header">
				<div>
					<h2 class="site-assistant__heading" id="site-assistant-title">Assistant du site</h2>
					<p class="site-assistant__subheading">Recherche locale dans les pages du Maroc 2030</p>
				</div>
				<button class="site-assistant__close" type="button" aria-label="Fermer l’assistant">×</button>
			</header>
			<p class="site-assistant__privacy">Sans LLM ni connexion externe : les questions restent dans cette page.</p>
			<div class="site-assistant__messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
			<div class="site-assistant__suggestions">
				<button class="site-assistant__suggestion" type="button" data-question="Quelles sont les grandes étapes de l’histoire du Maroc ?">Histoire du Maroc</button>
				<button class="site-assistant__suggestion" type="button" data-question="Quel plat découvrir à Marrakech ?">Plat de Marrakech</button>
				<button class="site-assistant__suggestion" type="button" data-question="Quelles musiques traditionnelles trouve-t-on au Maroc ?">Musiques</button>
			</div>
			<form class="site-assistant__form">
				<label class="visually-hidden" for="site-assistant-input">Votre question</label>
				<input class="site-assistant__input" id="site-assistant-input" name="question" type="text" maxlength="300" placeholder="Posez une question sur le site…" autocomplete="off" required>
				<button class="site-assistant__send" type="submit">Envoyer</button>
			</form>
		</section>
	`;
	document.body.appendChild(host);

	const toggle = host.querySelector(".site-assistant__toggle");
	const panel = host.querySelector(".site-assistant__panel");
	const closeButton = host.querySelector(".site-assistant__close");
	const messages = host.querySelector(".site-assistant__messages");
	const suggestions = host.querySelector(".site-assistant__suggestions");
	const form = host.querySelector(".site-assistant__form");
	const input = host.querySelector(".site-assistant__input");

	function appendMessage(kind, text) {
		const message = document.createElement("div");
		message.className = `site-assistant__message site-assistant__message--${kind}`;
		const paragraph = document.createElement("p");
		paragraph.textContent = text;
		message.appendChild(paragraph);
		messages.appendChild(message);
		messages.scrollTop = messages.scrollHeight;
		return message;
	}

	function appendAnswer(question) {
		appendMessage("user", question);
		const results = search(question);

		if (results.length === 0) {
			appendMessage("assistant", "Je ne trouve pas de passage assez précis dans le contenu du site. Essayez avec un sujet comme l’histoire, Fès, le gnawa, le tifinaghe ou la tanjia.");
			return;
		}

		const message = appendMessage("assistant", "Voici les passages les plus pertinents trouvés dans les pages du site :");
		const list = document.createElement("div");
		list.className = "site-assistant__results";

		results.forEach(result => {
			const card = document.createElement("article");
			card.className = "site-assistant__result";

			const heading = document.createElement("h3");
			heading.textContent = result.heading;
			card.appendChild(heading);

			const excerpt = document.createElement("p");
			excerpt.textContent = result.text.length > 420 ? `${result.text.slice(0, 417)}…` : result.text;
			card.appendChild(excerpt);

			const source = document.createElement("a");
			source.href = result.href;
			source.textContent = `Lire la page : ${result.page}`;
			card.appendChild(source);

			list.appendChild(card);
		});

		message.appendChild(list);
		messages.scrollTop = messages.scrollHeight;
	}

	function openPanel() {
		panel.hidden = false;
		toggle.setAttribute("aria-expanded", "true");
		input.focus();
	}

	function closePanel() {
		panel.hidden = true;
		toggle.setAttribute("aria-expanded", "false");
		toggle.focus();
	}

	appendMessage("assistant", "Bonjour ! Je retrouve des informations sur l’histoire, le patrimoine, la cuisine, la musique, les écritures et les proverbes marocains. Mes réponses sont des extraits des pages, pas des réponses générées par un modèle.");

	toggle.addEventListener("click", () => {
		if (panel.hidden) openPanel();
		else closePanel();
	});

	closeButton.addEventListener("click", closePanel);

	host.querySelectorAll("[data-question]").forEach(button => {
		button.addEventListener("click", () => {
			suggestions.hidden = true;
			appendAnswer(button.dataset.question);
			input.value = "";
		});
	});

	form.addEventListener("submit", event => {
		event.preventDefault();
		const question = input.value.trim();
		if (!question) return;
		suggestions.hidden = true;
		appendAnswer(question);
		input.value = "";
		input.focus();
	});

	document.addEventListener("keydown", event => {
		if (event.key === "Escape" && !panel.hidden) closePanel();
	});
})();
