function parseDate(dateString) {
	if (!dateString) {
		return NaN;
	}

	if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
		const [year, month, day] = dateString.split("-");
		return new Date(
			Number(year),
			Number(month) - 1,
			Number(day)
		).getTime();
	}
	return new Date(dateString).getTime();
}

function formatDate(dateString) {
	if (!dateString) {
		return "Unknown";
	}

	const date = new Date(dateString);

	return date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "long",
		day: "numeric"
	});
}

//Converts to M-D-YYYY
function dateToString(dateString) {
	if (!dateString) {
		return "Unknown";
	}

	const day = dateString[5] == 0 ? dateString[6] : dateString.slice(5, 7);

	switch (dateString.slice(8, 11)) {
		case "Jan": month = 1; break;
		case "Feb": month = 2; break;
		case "Mar": month = 3; break;
		case "Apr": month = 4; break;
		case "May": month = 5; break;
		case "Jun": month = 6; break;
		case "Jul": month = 7; break;
		case "Aug": month = 8; break;
		case "Sep": month = 9; break;
		case "Oct": month = 10; break;
		case "Nov": month = 11; break;
		case "Dec": month = 12; break;
	}

	return month + "-" + day + "-" + dateString.slice(12, 16);
}

//Converts to YYYY-MM-DD
function dateToJSString(dateString) {
	if (!dateString) {
		return "Unknown";
	}

	switch (dateString.slice(8, 11)) {
		case "Jan": month = "01"; break;
		case "Feb": month = "02"; break;
		case "Mar": month = "03"; break;
		case "Apr": month = "04"; break;
		case "May": month = "05"; break;
		case "Jun": month = "06"; break;
		case "Jul": month = "07"; break;
		case "Aug": month = "08"; break;
		case "Sep": month = "09"; break;
		case "Oct": month = "10"; break;
		case "Nov": month = "11"; break;
		case "Dec": month = "12"; break;
	}

	return dateString.slice(12, 16) + "-" + month + "-" + dateString.slice(5, 7);
}

//Converts to Month D, YYYY
function dateToStringCard(dateString) {
	if (!dateString) {
		return "Unknown";
	}

	const day = dateString[5] == 0 ? dateString[6] : dateString.slice(5, 7);

	switch (dateString.slice(8, 11)) {
		case "Jan": month = "January"; break;
		case "Feb": month = "February"; break;
		case "Mar": month = "March"; break;
		case "Apr": month = "April"; break;
		case "May": month = "May"; break;
		case "Jun": month = "June"; break;
		case "Jul": month = "July"; break;
		case "Aug": month = "August"; break;
		case "Sep": month = "September"; break;
		case "Oct": month = "October"; break;
		case "Nov": month = "November"; break;
		case "Dec": month = "December"; break;
	}

	return month + " " + day + ", " + dateString.slice(12, 16);
}

function updateSelectionButtons() {
    editBtn.disabled = selectedPoints.length === 0;
    deselectBtn.hidden = selectedPoints.length === 0;

    editBtn.parentElement.dataset.tooltip = selectedPoints.length === 0 ? "Select at least one location to edit." : "";
}

function refreshMarkers(points) {
	markerLayer.clearLayers();

	const dateField = getDateField();
	const useColors = document.getElementById("dateColors").checked && document.getElementById("sort").value != "default";

	let dates = [];

	if (useColors && dateField) {
		dates = points
			.map(point => point[dateField])
			.filter(date => date)
			.map(date => parseDate(date))
			.filter(date => !isNaN(date));
	}

	const minDate = parseDate("2002-04-03");

	const maxDate = dates.length
		? Math.max(...dates)
		: null;


	// Group points by coordinates
	const locations = new Map();

	points
		.filter(point =>
			Number.isFinite(point.lat) &&
			Number.isFinite(point.lon)
		)
		.forEach(point => {

			const lat = Number(point.lat);
			const lon = Number(point.lon);

			const key = `${lat.toFixed(6)},${lon.toFixed(6)}`;

			if (!locations.has(key)) {
				locations.set(key, []);
			}

			locations.get(key).push(point);
		});


	// Create one marker for each unique location
	locations.forEach(locationPoints => {

		const point = locationPoints[0];

		// Create popup containing every point at this location
		const popup = locationPoints.map(point => {

			const label = point.name || point.address;

			const parent = points.find(p => p.id === point.parentID);
			const parentLocation = parent
				? (parent.name || parent.address)
				: null;

			return `
				<div class="popup">

					<div class="popup-flexbox-label">
						${parentLocation
							? `<span class="popup-parent-location">${parentLocation}</span>`
							: ''
						}

						<strong class="popup-label ${!point.stillExists ? 'popup-closed' : ''}">
							${label}
						</strong>
					</div>

					<div class="popup-flexbox-outer">

						<div class="popup-flexbox">
							<span>First visited</span>
							<span>${dateToString(point.firstVisited) ?? "Unknown"}</span>
						</div>

						<div class="popup-flexbox">
							<span>Last visited</span>
							<span>${dateToString(point.lastVisited) ?? "Unknown"}</span>
						</div>

					</div>

				</div>
			`;

		}).join("<hr>");


		// Determine marker color
		let fillColor = "#FF0000";

		if (useColors) {

			// Since this marker represents multiple points,
			// use the most recent date among them.
			const locationDates = locationPoints
				.map(p => p[dateField])
				.filter(date => date)
				.map(date => parseDate(date))
				.filter(date => !isNaN(date));

			if (!dateField || locationDates.length === 0) {

				fillColor = "#808080";

			} else {

				const markerDate = Math.max(...locationDates);

				fillColor = getDateColor(
					markerDate,
					minDate,
					maxDate
				);
			}
		}


		const marker = L.circleMarker(
			[point.lat, point.lon],
			{
				radius: 7,
				fillColor: fillColor,
				color: "#444444",
				weight: 1,
				fillOpacity: 0.8
			}
		);

		marker
			.addTo(markerLayer)
			.bindPopup(popup);

		locationPoints.forEach(p => {
			markers[p.id] = marker;
		});
	});
}

function createCard(point) {

	const card = document.createElement("div");
	card.className = "point-card";
	if (!point.stillExists) { card.classList.add("card-closed"); }

	const parent = points.find(p => p.id === point.parentID);
	const parentLocation = parent ? (parent.name || parent.address) : null;

	card.innerHTML = `
		<div class="card-content">
			<div class="card-header">
				${parentLocation ? `<span class="popup-parent-location">${parentLocation}</span>` : ''}

				<h3>${point.name ?? point.address}</h3>

				${point.address && point.name ? `<p>${point.address}</p>` : ''}
			</div>

			<div class="visit-dates-container">
				<div class="visit-date">
					<strong>First visited:</strong>
					<p>${dateToStringCard(point.firstVisited) ?? "Unknown"}</p>
				</div>

				<div class="visit-date">
					<strong>Last visited:</strong>
					<p>${dateToStringCard(point.lastVisited) ?? "Unknown"}</p>
				</div>
			</div>
		</div>
	`;

	const addButton = document.createElement("button");
	addButton.className = "add-to-edit-btn";
	addButton.textContent = selectedPoints.includes(point.id) ? "✓" : "+";

	addButton.onclick = (event) => {
		event.stopPropagation();

		if (selectedPoints.includes(point.id)) {
			selectedPoints = selectedPoints.filter(id => id !== point.id);
			addButton.textContent = "+";
		} else {
			selectedPoints.push(point.id);
			addButton.textContent = "✓";
		}

		updateSelectionButtons();
	};

	card.appendChild(addButton);

	card.onclick = () => {

		map.flyTo([point.lat, point.lon], 18);
		markers[point.id].openPopup();

	};

	return card;
}

function renderCards(points) {

	const container = document.getElementById("card-container");

	container.innerHTML = "";

	points.forEach(point => {
		container.appendChild(createCard(point));
	});
}

function sortPoints() {

	switch (document.getElementById("sort").value) {

		case "newest":
			points.sort((a, b) => compareDates(a, b, "lastVisited", false));
			break;

		case "newest2":
			points.sort((a, b) => compareDates(a, b, "lastVisited", true));
			break;

		case "oldest":
			points.sort((a, b) => compareDates(a, b, "firstVisited", false));
			break;

		case "oldest2":
			points.sort((a, b) => compareDates(a, b, "firstVisited", true));
			break;

		case "default":
			points.sort((a, b) => b.id - a.id);
			break;
	}

	refreshMarkers(points);
	renderCards(points);
}

function compareDates(a, b, field, ascending = true) {

	if (!a[field] && !b[field]) return 0;
	if (!a[field]) return 1;
	if (!b[field]) return -1;

	const dateA = new Date(a[field]);
	const dateB = new Date(b[field]);

	return ascending ? dateA - dateB : dateB - dateA;
}

function getDateField() {

	const sort = document.getElementById("sort").value;

	switch (sort) {

		case "newest":
		case "newest2":
			return "lastVisited";

		case "oldest":
		case "oldest2":
			return "firstVisited";

		default:
			return null;
	}
}

function getDateColor(date, minDate, maxDate) {

	if (!date) {
		return "#999999";
	}

	const range = maxDate - minDate;

	if (range === 0) {
		return "#00FF00";
	}

	const position = (date - minDate) / range;

	let r;
	let g;

	if (position <= 0.5) {

		// Red -> Yellow
		r = 255;
		g = Math.round(510 * position);

	} else {

		// Yellow -> Green
		r = Math.round(510 * (1 - position));
		g = 255;
	}

	return `rgb(${r}, ${g}, 0)`;
}

function getSortedPoints() {
	const sortedPoints = [...points];
	sortFilteredPoints(sortedPoints);
	return sortedPoints;
}

function bindSearchInput(input, callback) {
    input.addEventListener("input", () => {
        callback(input.value);
    });
}

function sortFilteredPoints(filteredPoints) {

	switch (document.getElementById("sort").value) {

		case "default":
			filteredPoints.sort((a, b) => b.id - a.id);
			break;

		//Most recent last visit
		case "newest":
			filteredPoints.sort((a, b) =>
				compareDates(a, b, "lastVisited", false) || b.dayOrderLast - a.dayOrderLast || a.parentID - b.parentID
			);
			break;

		//Most recent first visit
		case "oldest":
			filteredPoints.sort((a, b) =>
				compareDates(a, b, "firstVisited", false) || b.dayOrderFirst - a.dayOrderFirst || b.parentID - a.parentID
			);
			break;

		//Least recent last visit
		case "newest2":
			filteredPoints.sort((a, b) =>
				compareDates(a, b, "lastVisited", true) || a.dayOrderLast - b.dayOrderLast || b.parentID - a.parentID
			);
			break;

		//Least recent first visit
		case "oldest2":
			filteredPoints.sort((a, b) =>
				compareDates(a, b, "firstVisited", true) || a.dayOrderFirst - b.dayOrderFirst || a.parentID - b.parentID
			);
			break;
	}
}

function getFilteredPoints(search = "", sourcePoints = getSortedPoints()) {
	search = search.toLowerCase().trim();

	return sourcePoints.filter(point => {

		const name = point.name ?? "";
		const address = point.address ?? "";
		const parent = points.find(p => p.id === point.parentID);
		const parentLocation = parent ? (parent.name || parent.address) : "";

		return name.toLowerCase().includes(search) ||
			address.toLowerCase().includes(search) ||
			parentLocation.toLowerCase().includes(search);
	});
}

function updateSuggestions(searchWrapper, searchInput, suggestionsBox, searchValue = "") {
	suggestionsBox.innerHTML = "";

	if (!searchValue.trim()) {
		searchWrapper.classList.remove("active");
		return;
	}

	const matches = getFilteredPoints(searchValue);

	matches.forEach(point => {
		const li = document.createElement("li");

		li.innerHTML = `
				<div class="name-and-address">
					${point.name ? `<span>${point.name}</span>` : ''}
					${point.name && point.address ? `<br>` : ''}
					${point.address && !point.name ? `<span>${point.address}</span>` : ''}
					${point.address && point.name ? `<small>${point.address}</small>` : ''}
				</div>
			`;

		li.addEventListener("mousedown", event => {
			event.preventDefault();

			parentID = point.id;
			searchInput.value = point.name || point.address;

			suggestionsBox.innerHTML = "";
			searchWrapper.classList.remove("active");
		});

		suggestionsBox.appendChild(li);
	});

	searchWrapper.classList.toggle("active", matches.length > 0);
}

function updateDisplay(searchValue = "") {
	displayedPoints = getSortedPoints();
	const filteredPoints = getFilteredPoints(searchValue, displayedPoints);
	refreshMarkers(filteredPoints);
	renderCards(filteredPoints);
}

function createModal() {
	const modal = document.createElement("div");
	modal.className = "modal";
	modal.innerHTML = `<div class="modal-content"></div>`;
	document.body.appendChild(modal);
	return modal;
}

function openEditorModal(selectedLocations) {
	const modal = document.querySelector(".modal");
	const content = modal.querySelector(".modal-content");

	content.innerHTML = `
		<span class="close-modal">&times;</span>

		<div class="batch-edit-container">
			<div id="edit-labels" class="edit-grid">
				<h2>Edit ${selectedLocations.length} ${selectedLocations.length == 1 ? "Location" : "Locations"}</h2>
				<span>Last Visited:</span>
				<span>Day Index:</span>
			</div>
			<div class="modal-point-list">
				${selectedLocations.map(point => `
					<hr class="modal-hr">
					<div class="batch-edit-point edit-grid" data-id="${point.id}">
						
						<div class="name-and-address">
							${point.name ? `<span>${point.name}</span>` : ''}
							${point.name && point.address ? `<br>` : ''}
							${point.address && !point.name ? `<span>${point.address}</span>` : ''}
							${point.address && point.name ? `<small>${point.address}</small>` : ''}
						</div>

						<div>
							<input type="date" name="edit-last-visited" class="edit-last-visited"
								value="${dateToJSString(point.lastVisited) ?? ""}">
						</div>
						
						<div>
							<input type="number" name="edit-day-order-last" class="edit-day-order-last"
								value="${point.dayOrderLast ?? ""}">
						</div>
					</div>
				`).join("")}
				<hr class="modal-hr">
			</div>
			
			<div id="modal-bottom-buttons" class="edit-grid">
				<div><button id="save-all-points">Save All</button></div>
				<div><button id="set-all-to-today">Set all to today</button></div>
				<div><button id="clear-day-indices">Clear day indices</button></div>
			</div>
		</div>
	`;

	modal.style.display = "flex";

	//Close modal
	modal.querySelector(".close-modal").onclick = () => {
		modal.style.display = "none";
	};

	//Close when clicking outside the modal
	modal.onclick = (event) => {
		if (event.target === modal) {
			modal.style.display = "none";
		}
	};

	modal.querySelector("#set-all-to-today").onclick = () => {
		const today = new Date();
		const localDate = today.getFullYear() + "-" +
			String(today.getMonth() + 1).padStart(2, "0") + "-" +
			String(today.getDate()).padStart(2, "0");
		
		modal.querySelectorAll(".edit-last-visited").forEach(input => {
			input.value = localDate;
		});
	};

	modal.querySelector("#clear-day-indices").onclick = () => {
		modal.querySelectorAll(".edit-day-order-last").forEach(input => {
			input.value = null;
		});
	};

	modal.querySelector("#save-all-points").onclick = () => {
		saveEditedPoints(modal);
	};
}

function openAddModal() {
	const modal = document.querySelector(".modal");
	const content = modal.querySelector(".modal-content");

	content.innerHTML = `
		<span class="close-modal">&times;</span>

		<div class="batch-edit-container">
			<h2>Add point:</h2>
			<div id="add-point-container">
				<div class="add-grid">
					<div>
						<h3>Name</h3>
						<input 
							type="text"
							id="add-point-name"
							name="add-point-name"
							class="add-point-field"
							autocomplete="off"
						>
					</div>
					<div>
						<h3>Address</h3>
						<input
							type="text"
							id="add-point-address"
							name="add-point-address"
							class="add-point-field"
							autocomplete="off"
						>
					</div>
					<div>
						<h3>Coordinates</h3>
						<input
							type="text"
							id="add-point-coordinates"
							name="add-point-coordinates"
							class="add-point-field"
						>
					</div>
				</div>
				<div class="add-grid">
					<div>
						<h3>First visited</h3>
						<input
							type="date"
							id="add-point-first-date"
							class="edit-last-visited add-point-field-2"
							name="add-point-first-date"
						>
						<input
							type="number"
							id="add-point-first-index"
							class="edit-day-order-last add-point-field-2"
							name="add-point-first-index"
						>
					</div>
					<div>
						<h3>Last visited</h3>
						<input
							type="date"
							id="add-point-last-date"
							class="edit-last-visited add-point-field-2"
							name="add-point-last-date"
						>
						<input
							type="number"
							id="add-point-last-index"
							class="edit-day-order-last add-point-field-2"
							name="add-point-last-index"
						>
					</div>
					<div>
						<h3>Parent</h3>
						<div class="parent-search-input">
							<input
								type="text"
								id="parent-search"
								class="search add-point-field"
								placeholder="Search a location.."
							>
							<ul class="autocom-box"></ul>
						</div>
					</div>
				</div>
				<div class="add-grid">
					<div id="type">
						<h3>Type</h3>
						<select id="add-point-type" name="add-point-type">
							<option value="none">None</option>
							<option value="house">House</option>
							<option value="park">Park</option>
							<option value="airport">Airport</option>
						</select>
					</div>

					<div>
						<input
							type="checkbox"
							id="add-point-still-exists"
							name="add-point-still-exists"
							checked
						>
						<label for="add-point-still-exists">Still exists</label>
					</div>

					<div>
						<input
							type="checkbox"
							id="add-point-been-in"
							name="add-point-been-in"
							checked
						>
						<label for="add-point-been-in">Been in</label>
					</div>
				</div>
			</div>
			<br>
			<div id="add-modal-bottom-buttons">
				<div>
					<button id="save-new-point">Save</button>
					<button id="save-and-continue">Save & Add Another</button>
				</div>
				<div><button id="clear">Clear</button></div>
			</div>
		</div>
	`;

	modal.style.display = "flex";

	//Close modal
	modal.querySelector(".close-modal").onclick = () => {
		modal.style.display = "none";
	};

	//Close when clicking outside the modal
	modal.onclick = (event) => {
		if (event.target === modal) {
			modal.style.display = "none";
		}
	};

	const searchWrapper = document.querySelector(".parent-search-input");
	const searchInput = document.getElementById("parent-search");
	const suggestionsBox = searchWrapper.querySelector(".autocom-box");

	bindSearchInput(searchInput, searchValue => {
		parentID = null;
		updateSuggestions(
			searchWrapper,
			searchInput,
			suggestionsBox,
			searchValue
		);
	});

	function resetFields() {
		modal.querySelectorAll(".add-point-field").forEach(input => {
			input.value = null;
		});
		modal.querySelectorAll(".add-point-field-2").forEach(input => {
			input.value = "";
		});
		modal.querySelector("#parent-search").value = "";
		parentID = null;
		modal.querySelector("#add-point-type").value = "none";
		modal.querySelector("#add-point-still-exists").checked = true;
		modal.querySelector("#add-point-been-in").checked = true;
	}

	modal.querySelector("#save-new-point").onclick = () => {
		addNewPoint(modal);
		modal.style.display = "none";
	};

	modal.querySelector("#save-and-continue").onclick = () => {
		addNewPoint(modal);
		resetFields();
	};

	modal.querySelector("#clear").onclick = () => {
		resetFields();
	};
}

async function saveEditedPoints(modal) {
	const editedPoints = [];

	modal.querySelectorAll(".batch-edit-point").forEach(container => {
		const dayOrderLastValue = container.querySelector(".edit-day-order-last").value;

		editedPoints.push({
			id: Number(container.dataset.id),
			lastVisited: container.querySelector(".edit-last-visited").value || null,
			dayOrderLast: dayOrderLastValue === ""
				? null
				: Number(dayOrderLastValue)
		});
	});

	try {
		const response = await fetch("/update_points", {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify(editedPoints)
		});

		const result = await response.json();

		if (!response.ok) {
			throw new Error(result.error || "Failed to update locations.");
		}

		selectedPoints = [];
		updateSelectionButtons();
		console.log(result.message);

		modal.style.display = "none";

		// Refresh the displayed locations
		const pointsResponse = await fetch("/points");
		points = await pointsResponse.json();
		updateDisplay(cardSearch.value);

	} catch (error) {
		console.error("Error updating locations:", error);
		alert("Failed to save locations: " + error.message);
	}
}

async function addNewPoint(modal) {
	const name = modal.querySelector("#add-point-name").value;
	const address = modal.querySelector("#add-point-address").value;
	const coordinatesString = modal.querySelector("#add-point-coordinates").value;

	let coordinates = [null, null];
	if(/^-?\d+(\.\d+)?[,][ ]*-?\d+(\.\d+)?$/.test(coordinatesString)) {
		coordinates = coordinatesString.split(",");
	}

	if(!name && !address && !(coordinates[0] && coordinates[1])) {
		return;
	}

	const firstDate = modal.querySelector("#add-point-first-date").value;
	const firstIndex = modal.querySelector("#add-point-first-index").value;
	const lastDate = modal.querySelector("#add-point-last-date").value;
	const lastIndex = modal.querySelector("#add-point-last-index").value;
	const parent = parentID;
	const type = modal.querySelector("#add-point-type").value;
	const stillExists = modal.querySelector("#add-point-still-exists").checked;
	const beenIn = modal.querySelector("#add-point-been-in").checked;

	const newPoint = {
		name: name,
		address: address,
		lat: coordinates[0],
		lon: coordinates[1],
		firstVisited: firstDate,
		lastVisited: lastDate,
		dayOrderFirst: firstIndex,
		dayOrderLast: lastIndex,
		type: type,
		stillExists: stillExists,
		beenIn: beenIn,
		parentID: parent
	};

	try {
		const response = await fetch("/points", {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify(newPoint)
		});

		const result = await response.json();

		if (!response.ok) {
			throw new Error(result.error || "Failed to add location.");
		}

		// Refresh the displayed locations
		const pointsResponse = await fetch("/points");
		points = await pointsResponse.json();
		updateDisplay(cardSearch.value);

	} catch (error) {
		console.error("Error adding location:", error);
		alert("Failed to save location: " + error.message);
	}
}

const map = L.map('map').setView([10, 0], 3);

let markers = {};

L.tileLayer(
	'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
	{
		attribution: '&copy; OpenStreetMap contributors'
	}).addTo(map);

let points = [];

fetch("/points")
	.then(r => r.json())
	.then(data => {

		points = data;
		updateDisplay();

	});

const markerLayer = L.layerGroup().addTo(map);

const modal = createModal();


document.getElementById("add-btn").onclick = () => {
	openAddModal();
};

let parentID = null;

const cardSearch = document.getElementById("card-search");
const sortSelect = document.getElementById("sort");
const dateColors = document.getElementById("dateColors");

document.getElementById("dateColors").addEventListener("change", () => {
	updateDisplay(cardSearch.value);
});

// Sidebar search
bindSearchInput(cardSearch, searchValue => {
	updateDisplay(searchValue);
});

// Sorting
sortSelect.addEventListener("change", () => {
	updateDisplay(cardSearch.value);
});

// Date colors
dateColors.addEventListener("change", () => {
	updateDisplay(cardSearch.value);
});

const editBtn = document.getElementById("editBtn");
editBtn.disabled = true;

let selectedPoints = [];
let displayedPoints = [];

const editTooltip = editBtn.parentElement;
editTooltip.dataset.tooltip = selectedPoints.length === 0 ? "Select at least one location to edit." : "";

editBtn.onclick = () => {
	if (selectedPoints.length === 0) {
		alert("Select at least one location first.");
		return;
	}

	const selectedLocations = displayedPoints.filter(point =>
		selectedPoints.includes(point.id)
	);

	openEditorModal(selectedLocations);
};

const deselectBtn = document.getElementById("deselectBtn");
deselectBtn.hidden = true;

deselectBtn.onclick = () => {
	selectedPoints = [];
	editBtn.disabled = true;
	deselectBtn.hidden = true;
	updateSelectionButtons();
	updateDisplay(cardSearch.value);
};