const token = 'WpWwMaX5I9iJtUMZ1jGhUT6BD7vKvjt2IhXfZEstAOe';
const projectId = 'aeecfc99-191a-4fab-9441-dd9decc613b9';
const envId = '49464f04-6dec-47ce-88f2-66bf138baf69'; // production environment

async function addDatabase() {
  const query = `
    mutation {
      pluginCreate(input: {
        projectId: "${projectId}",
        plugin: "postgresql"
      }) {
        id
      }
    }
  `;
  const res = await fetch('https://backboard.railway.app/graphql/v2', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  const data = await res.json();
  console.log("DB Plugin Creation:", JSON.stringify(data));
}

addDatabase();
