const token = 'f472b470-541f-459c-ae2d-1ac61fa51f9c';
const frontendServiceId = '53397240-5cff-46a7-a541-137578350426';
const projectId = 'aeecfc99-191a-4fab-9441-dd9decc613b9';

async function checkFrontend() {
  const query = `{
    service(id: "${frontendServiceId}") {
      id
      name
      repoTriggers { edges { node { id branch repository } } }
      serviceInstances {
        edges {
          node {
            id
            source { repo }
            rootDirectory
          }
        }
      }
    }
    deployments(
      first: 2,
      input: { serviceId: "${frontendServiceId}", projectId: "${projectId}" }
    ) {
      edges {
        node {
          id
          status
          createdAt
          meta
        }
      }
    }
  }`;
  const res = await fetch('https://backboard.railway.app/graphql/v2', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  const data = await res.json();
  const svc = data?.data?.service;
  const deps = data?.data?.deployments?.edges;

  console.log('=== FRONTEND SERVICE ===');
  console.log('Name:', svc?.name);
  console.log('Repo triggers:', JSON.stringify(svc?.repoTriggers?.edges));
  console.log('Source:', JSON.stringify(svc?.serviceInstances?.edges?.[0]?.node?.source));
  console.log('Root dir:', svc?.serviceInstances?.edges?.[0]?.node?.rootDirectory);
  console.log('\n=== LATEST DEPLOYMENTS ===');
  deps?.forEach((d, i) => {
    const meta = d.node.meta || {};
    console.log(`[${i+1}] Status: ${d.node.status} | Created: ${d.node.createdAt}`);
    console.log(`     Commit: ${meta.commitMessage || 'N/A'} | Reason: ${meta.reason || 'N/A'}`);
  });
}

checkFrontend();
