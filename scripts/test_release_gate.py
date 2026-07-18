from __future__ import annotations

import unittest
from collections.abc import Mapping, Sequence

from scripts import release_gate


class ReleaseEnvironmentTests(unittest.TestCase):
    def test_release_environment_uses_a_disposable_project_and_documented_ports(
        self,
    ) -> None:
        original = {
            "COMPOSE_FILE": "/tmp/unrelated-compose.yml",
            "COMPOSE_PROFILES": "unrelated-profile",
            "COMPOSE_PROJECT_NAME": "developer-project",
            "WEB_PORT": "9080",
        }

        environment = release_gate.documented_release_environment(original)

        self.assertEqual(
            environment["COMPOSE_FILE"], str(release_gate.REPO_ROOT / "compose.yml")
        )
        self.assertEqual(environment["COMPOSE_PROFILES"], "")
        self.assertEqual(environment["COMPOSE_PROJECT_NAME"], "night-owl-release-gate")
        self.assertEqual(environment["WEB_PORT"], "8080")
        self.assertEqual(environment["KEYCLOAK_PORT"], "8082")
        self.assertEqual(
            environment["VITE_OIDC_ISSUER_URL"],
            "http://localhost:8082/realms/night-owl",
        )
        self.assertEqual(original["COMPOSE_PROJECT_NAME"], "developer-project")


class CleanAcceptanceTests(unittest.TestCase):
    def test_clean_acceptance_restores_a_previously_running_normal_stack(self) -> None:
        calls: list[tuple[str, tuple[str, ...], str | None]] = []

        def run(
            name: str,
            command: Sequence[str],
            environment: Mapping[str, str] | None = None,
        ) -> None:
            calls.append(
                (name, tuple(command), (environment or {}).get("COMPOSE_PROJECT_NAME"))
            )

        def capture(command: Sequence[str], environment: Mapping[str, str]) -> str:
            self.assertEqual(
                environment["COMPOSE_PROJECT_NAME"], release_gate.NORMAL_PROJECT
            )
            self.assertEqual(
                environment["COMPOSE_FILE"], str(release_gate.REPO_ROOT / "compose.yml")
            )
            self.assertEqual(tuple(command[:3]), ("docker", "compose", "ps"))
            return "web\napi\n"

        release_gate.run_clean_acceptance(run=run, capture=capture)

        names = [name for name, _, _ in calls]
        self.assertLess(
            names.index("Reset disposable Compose project"),
            names.index("Stop normal Compose project"),
        )
        self.assertLess(
            names.index("Stop normal Compose project"),
            names.index("Start clean Compose project"),
        )
        self.assertLess(
            names.index("Migration drift"),
            names.index("Remove disposable Compose project"),
        )
        self.assertEqual(names[-1], "Restore normal Compose project")
        release_calls = [call for call in calls if call[2] == "night-owl-release-gate"]
        self.assertTrue(release_calls)
        self.assertTrue(
            all(project == "night-owl-release-gate" for _, _, project in release_calls)
        )

    def test_clean_acceptance_cleans_and_restores_after_a_gate_failure(self) -> None:
        calls: list[str] = []

        def run(
            name: str,
            command: Sequence[str],
            environment: Mapping[str, str] | None = None,
        ) -> None:
            del command, environment
            calls.append(name)
            if name == "Compose smoke":
                raise release_gate.ReleaseGateError("smoke failed")

        with self.assertRaisesRegex(release_gate.ReleaseGateError, "smoke failed"):
            release_gate.run_clean_acceptance(
                run=run,
                capture=lambda _command, _environment: "web\n",
            )

        self.assertIn("Remove disposable Compose project", calls)
        self.assertEqual(calls[-1], "Restore normal Compose project")


if __name__ == "__main__":
    unittest.main()
