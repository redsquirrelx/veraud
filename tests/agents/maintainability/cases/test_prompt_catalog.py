"""Los participantes V2 mantienen paquetes de prompt aislados entre sí."""

from pathlib import Path

from agent_contracts import PARTICIPANTS, participant_execution


def test_each_v2_participant_uses_a_distinct_prompt_directory():
    directories = {
        Path(participant_execution(identifier).prompt_directory)
        for identifier in PARTICIPANTS
    }
    assert len(directories) == len(PARTICIPANTS)
