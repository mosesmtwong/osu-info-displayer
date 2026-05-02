// ==UserScript==
// @name         osu_test
// @namespace    https://osu.ppy.sh/
// @version      2025-05-12
// @description  try to take over the world!
// @author       You
// @match        https://osu.ppy.sh/users/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=ppy.sh
// @grant        none
// ==/UserScript==

(() => {
	"use strict";
	console.log("running");
	let loop = null;

	// Ran every second until finds the div
	async function main() {
		const allHeadings = document.querySelectorAll("h3.title");
		let bestPerformanceHeading = null;

		for (const heading of allHeadings) {
			const text = heading.textContent.trim();
			if (text.startsWith("Best Performance")) {
				bestPerformanceHeading = heading;
				break;
			}
		}
		if (bestPerformanceHeading) {
			let topPlayListElement = bestPerformanceHeading.nextElementSibling;
			// console.log(topPlayListElement);
			if (topPlayListElement.matches(".play-detail-list.u-relative")) {
				stopLoop();
				let token = await auth();
				// console.log(token);
				let userID = window.location.href.split("/").pop();
				console.log(userID);
				let topPlayDetails = await getTopPlays(userID, token);
				addSlider(topPlayListElement);
				updateAll(topPlayDetails, topPlayListElement);
				checkButton(topPlayDetails, topPlayListElement);
			}
		}
	}

	// asks for token from api
	function auth() {
		console.log("starting auth");
		const url = new URL("https://osu.ppy.sh/oauth/token");
		const headers = {
			Accept: "application/json",
			"Content-Type": "application/x-www-form-urlencoded",
		};
		const body =
			"client_id=xxxxxx&client_secret=xxxxxxxxxxxx&grant_type=client_credentials&scope=public";

		const access_token = fetch(url, {
			method: "POST",
			headers,
			body,
		})
			.then((response) => response.json())
			.then((data) => {
				return data.access_token;
			});
		console.log("finish auth");
		return access_token;
	}

	// asks for top 200 plays from api
	async function getTopPlays(userID, token) {
		const url = new URL(
			`https://osu.ppy.sh/api/v2/users/${userID}/scores/best`
		);
		const params = {
			legacy_only: "0",
			include_fails: "0",
			mode: "osu",
			limit: "100",
			offset: "0",
		};
		Object.keys(params).forEach((key) =>
			url.searchParams.append(key, params[key])
		);

		const headers = {
			Accept: "application/json",
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		};

		const tmp1 = await fetch(url, {
			method: "GET",
			headers,
		})
			.then((response) => response.json())
			.then((data) => {
				const scores = [];
				for (const i in data) {
					let tmp = [];
					tmp.push(data[i].max_combo);
					tmp.push(data[i].statistics.count_300);
					tmp.push(data[i].statistics.count_100);
					tmp.push(data[i].statistics.count_50);
					tmp.push(data[i].statistics.count_miss);
					tmp.push(data[i].perfect);
					scores.push(tmp);
				}
				return scores;
			});
		params.offset = "100";
		Object.keys(params).forEach((key) =>
			url.searchParams.append(key, params[key])
		);

		const tmp2 = await fetch(url, {
			method: "GET",
			headers,
		})
			.then((response) => response.json())
			.then((data) => {
				const scores = [];
				for (const i in data) {
					let tmp = [];
					tmp.push(data[i].max_combo);
					tmp.push(data[i].statistics.count_300);
					tmp.push(data[i].statistics.count_100);
					tmp.push(data[i].statistics.count_50);
					tmp.push(data[i].statistics.count_miss);
					tmp.push(data[i].perfect);
					scores.push(tmp);
				}
				return scores;
			});
		let topPlayDetails = tmp1.concat(tmp2);

		return topPlayDetails;
	}

	// add details to every play
	function updateAll(topPlayDetails, topPlayListElement) {
		// console.log(topPlayListElement);
		const elements = document.querySelectorAll("div.score_details");
		elements.forEach((element) => {
			element.remove();
		});

		let num = topPlayListElement.childElementCount - 1;
		num = num == 199 ? num + 1 : num;
		// console.log(num);
		for (let i = 0; i < num; i++) {
			addScore(i, topPlayDetails[i], topPlayListElement);
		}
	}

	// add details to a specific play
	function addScore(num, data, topPlayListElement) {
		const container = document.createElement("div");
		container.classList.add("score_details");

		// "combox" span — color depends on perfect
		const comboxSpan = document.createElement("span");
		comboxSpan.textContent = `x${data[0]}`;
		comboxSpan.style.color = data[5] ? "gold" : "white";
		comboxSpan.style.fontWeight = "bold";

		// Add " [ " — white
		const openBracket = document.createElement("span");
		openBracket.textContent = " [ ";
		openBracket.style.color = "white";

		// "300" — blue
		const part300 = document.createElement("span");
		part300.textContent = `${data[1]}`;
		part300.style.color = "#49FAFF";

		// " / " — white
		const slash1 = document.createElement("span");
		slash1.textContent = " / ";
		slash1.style.color = "white";

		// "100" — green
		const part100 = document.createElement("span");
		part100.textContent = `${data[2]}`;
		part100.style.color = "#58E116";

		// " / " — white
		const slash2 = document.createElement("span");
		slash2.textContent = " / ";
		slash2.style.color = "white";

		// "50" — orange
		const part50 = document.createElement("span");
		part50.textContent = `${data[3]}`;
		part50.style.color = "#edbb2f";

		// " / " — white
		const slash3 = document.createElement("span");
		slash3.textContent = " / ";
		slash3.style.color = "white";

		// "miss" — red
		const partMiss = document.createElement("span");
		partMiss.textContent = `${data[4]}`;
		partMiss.style.color = "#fa412d";

		// " ]" — white
		const closeBracket = document.createElement("span");
		closeBracket.textContent = " ]";
		closeBracket.style.color = "white";

		// Assemble everything into the container
		container.appendChild(comboxSpan);
		container.appendChild(openBracket);
		container.appendChild(part300);
		container.appendChild(slash1);
		container.appendChild(part100);
		container.appendChild(slash2);
		container.appendChild(part50);
		container.appendChild(slash3);
		container.appendChild(partMiss);
		container.appendChild(closeBracket);

		const element = topPlayListElement.children[num].children[0].children[1];
		const child =
			topPlayListElement.children[num].children[0].children[1].children[1];
		element.insertBefore(container, child);
	}

	function checkButton(topPlayDetails, topPlayListElement) {
		const buttons = document.getElementsByClassName(
			"show-more-link show-more-link--profile-page"
		);
		for (let i = 0; i < buttons.length; i++) {
			buttons[i].addEventListener(
				"click",
				() => {
					// console.log("pressed");
					setTimeout(updateAll, 1000, topPlayDetails, topPlayListElement);
					setTimeout(checkButton, 1500, topPlayDetails, topPlayListElement);
				},
				{ once: true }
			);
		}
	}

	function addSlider(topPlayListElement) {
		let container = document.createElement("div");
		container.classList.add("slider-container");
		let sliderElement = document.createElement("input");
		sliderElement.type = "range";
		sliderElement.min = "1";
		sliderElement.max = "365";
		sliderElement.value = "1";
		sliderElement.classList.add("sorting-slider");
		let dateElement = document.createElement("span");
		highlighter();
		sliderElement.oninput = () => {
			highlighter();
		};
		container.appendChild(sliderElement);
		container.appendChild(dateElement);

		// topPlayListElement.appendChild(container);
		topPlayListElement.parentElement.insertBefore(
			container,
			topPlayListElement
		);
		function highlighter() {
			dateElement.innerHTML = `Highligh last ${sliderElement.value} days`;
			let targetDate = new Date();
			targetDate.setDate(targetDate.getDate() - sliderElement.value);
			let length =
				topPlayListElement.childElementCount == 200
					? 200
					: topPlayListElement.childElementCount - 1;
			console.log(length);
			for (let i = 0; i < length; i++) {
				let scoreDate = new Date(
					topPlayListElement.children[i]
						.querySelector("time.js-timeago")
						.getAttribute("datetime")
				);
				const selected = topPlayListElement.getElementsByClassName(
					"play-detail play-detail--highlightable"
				)[i];
				const selected2 = topPlayListElement.getElementsByClassName(
					"play-detail__group play-detail__group--top"
				)[i];
				if (scoreDate > targetDate) {
					selected.style.backgroundColor = "green";
					selected2.style.backgroundColor = "green";
				} else {
					selected.style.removeProperty("background-color");
					selected2.style.removeProperty("background-color");
				}
			}
		}
	}

	function startLoop() {
		if (loop) return;
		console.log("starting loop");
		loop = setInterval(main, 1000);
	}

	function stopLoop() {
		if (loop) {
			console.log("stopping loop");
			clearInterval(loop);
			loop = null;
		}
	}

	startLoop();

	let currentPath = location.pathname + location.search;
	setInterval(() => {
		const newPath = location.pathname + location.search;
		if (newPath !== currentPath) {
			currentPath = newPath;
			console.log("Page changed, restarting interval...");
			startLoop();
		}
	}, 1000);

	// setTimeout(main, 3000);

	// addEventListener("load", () => setTimeout(main, 2000));
})();
