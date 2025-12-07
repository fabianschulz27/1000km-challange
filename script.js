const CLUB_ID = "YOUR_CLUB_ID";

async function loadActivities() {
    const url = `https://www.strava.com/api/v3/clubs/${CLUB_ID}/activities`;

    const response = await fetch(url);
    const data = await response.json();

    // Daten nach Athlet gruppieren
    const athletes = {};

    data.forEach(act => {
        const name = act.athlete.firstname + " " + act.athlete.lastname;

        if (!athletes[name]) {
            athletes[name] = {
                distance: 0,
                elevation: 0,
                paceAvg: [],
                points: 0
            };
        }

        const km = act.distance / 1000;
        const hm = act.total_elevation_gain;
        const pace = act.moving_time / (km || 1);

        athletes[name].distance += km;
        athletes[name].elevation += hm;
        athletes[name].paceAvg.push(pace);
    });

    // Punkte berechnen
    Object.keys(athletes).forEach(name => {
        const a = athletes[name];
        const avgPace = a.paceAvg.reduce((x,y)=>x+y,0) / a.paceAvg.length;

        const paceBonus =
            avgPace < 5*60 ? 10 :
            avgPace < 6*60 ? 5 : 0;

        a.points =
            a.distance * 1 +
            a.elevation / 100 * 2 +
            paceBonus;

        a.avgPaceFormatted = (avgPace / 60).toFixed(2).replace(".", ":");
    });

    render(athletes);
}

function render(athletes) {
    const list = Object.entries(athletes)
        .sort((a, b) => b[1].points - a[1].points);

    let totalKm = 0;

    const tbody = document.getElementById("leaderboard-body");
    tbody.innerHTML = "";

    list.forEach(([name, stats], idx) => {
        totalKm += stats.distance;

        tbody.innerHTML += `
            <tr>
                <td>${idx + 1}</td>
                <td>${name}</td>
                <td>${stats.distance.toFixed(1)}</td>
                <td>${stats.elevation.toFixed(0)}</td>
                <td>${stats.avgPaceFormatted}</td>
                <td>${stats.points.toFixed(0)}</td>
            </tr>
        `;
    });

    document.getElementById("team-stats").innerHTML =
        `Gesamtkilometer: ${totalKm.toFixed(1)} km`;
}

loadActivities();