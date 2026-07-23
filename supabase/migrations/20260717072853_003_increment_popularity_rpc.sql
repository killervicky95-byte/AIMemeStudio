/*
# Add increment_template_popularity RPC function

## Summary
Creates a stored procedure to atomically increment the popularity counter
on a meme_template row. Called from the frontend when a user selects/uses
a template, to improve ranking over time.

## Security
- SECURITY DEFINER so the anon role can call it without needing UPDATE policy
  (though the UPDATE policy already exists).
- Uses STRICT mode for parameter safety.
*/

CREATE OR REPLACE FUNCTION increment_template_popularity(template_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
STRICT
AS $$
BEGIN
  UPDATE meme_templates
  SET popularity = popularity + 1
  WHERE id = template_id;
END;
$$;

GRANT EXECUTE ON FUNCTION increment_template_popularity(uuid) TO anon, authenticated;