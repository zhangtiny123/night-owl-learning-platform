import { ApiError } from "./errors"

export async function loadLearningContracts(): Promise<typeof import("./learningContracts")> {
  try {
    return await import("./learningContracts")
  } catch {
    throw new ApiError("offline", "Night Owl could not load the learning workspace.")
  }
}

export async function loadAssessmentContracts(): Promise<typeof import("./assessmentContracts")> {
  try {
    return await import("./assessmentContracts")
  } catch {
    throw new ApiError("offline", "Night Owl could not load the assessment workspace.")
  }
}

export async function loadMentorContracts(): Promise<typeof import("./mentorContracts")> {
  try {
    return await import("./mentorContracts")
  } catch {
    throw new ApiError("offline", "Night Owl could not load the mentor workspace.")
  }
}

export async function loadOperationsContracts(): Promise<typeof import("./operationsContracts")> {
  try {
    return await import("./operationsContracts")
  } catch {
    throw new ApiError("offline", "Night Owl could not load the operations workspace.")
  }
}
