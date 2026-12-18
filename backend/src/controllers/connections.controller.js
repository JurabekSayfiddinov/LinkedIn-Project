import * as service from "../services/connections.service.js";
import {
  getSentRequests as getSentRequestsService,
} from "../services/connections.service.js";
export async function getConnections(req, res) {
  const data = await service.getConnections(req.user.id);

  res.status(200).json(data);
}

export async function getRequests(req, res) {
  const data = await service.getRequests(req.user.id);

  res.status(200).json(data);
}

export async function sendRequest(req, res) {
  const data = await service.sendRequest(
    req.user.id,
    req.params.userId
  );

  res.status(201).json(data);
}

export async function acceptRequest(req, res) {
  const data = await service.acceptRequest(
    req.params.id,
    req.user.id
  );

  res.status(200).json(data);
}

export async function declineRequest(req, res) {
  const data = await service.declineRequest(
    req.params.id,
    req.user.id
  );

  res.status(200).json(data);
}

export async function removeConnection(req, res) {
  const data = await service.removeConnection(
    req.params.id,
    req.user.id
  );

  res.status(200).json(data);
}
export async function getSentRequests(req, res) {
  const requests = await getSentRequestsService(
    req.user.id
  );

  res.status(200).json(requests);
}