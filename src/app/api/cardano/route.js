  const r = await fetch(
    "https://cardano-preview.blockfrost.io/api/v0/health",
    {
      headers: {
        project_id: process.env.BLOCKFROST_KEY,
      },
    }
  );

  const data = await r.json();

  return Response.json(data);
}
