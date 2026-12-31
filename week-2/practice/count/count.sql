-- Practice: how many different learners lost work?  Check it with: npm run practice count
--
-- save_requests has every save that learners sent us.
-- sessions has every save we kept.
-- Finish this query. It should give one number: how many different learners sent a save we didn't keep.
--
-- LEFT JOIN keeps every request, even when there's no matching session.
-- When nothing matched, everything that comes from sessions is empty, so sessions.id is NULL.
-- Take out each ____ and write what belongs there.

SELECT COUNT(DISTINCT save_requests.learner_id) AS learners
FROM save_requests
LEFT JOIN sessions
  ON sessions.learner_id = save_requests.learner_id
  AND sessions.topic = ____
  AND sessions.day = ____
WHERE sessions.id IS ____;
