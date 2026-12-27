import { warnNodes } from './const';

export const checkIsWarnStage = (stageName, nodes) => {
  const warnNodeName = warnNodes?.[stageName] || [];
  const validNodes = nodes.filter((node) => node !== undefined);

  if (validNodes.length === 0) return false;

  const hasWarnNodeName = validNodes.some(
    (node) => node?.node_name && warnNodeName.includes(node.node_name),
  );
  if (!hasWarnNodeName) return false;

  return validNodes.some((node) => {
    const outputs = node?.outputs;
    if (!outputs) return false;

    const hasErrorResult = outputs.result?.detail === 'done with error';
    const hasTracebackError = outputs.traceback?.includes?.('get_no_site_id_list');

    return hasErrorResult || hasTracebackError;
  });
};
export const isWarnStage = (progressDetail) => {
  const warnStage = Object.keys(warnNodes);
  if (!warnStage.includes(progressDetail.stage_name)) {
    return false;
  }
  if (
    !progressDetail ||
    !progressDetail.work_nodes_detail ||
    !Array.isArray(progressDetail.work_nodes_detail)
  ) {
    return false;
  } else {
    return checkIsWarnStage(progressDetail.stage_name, progressDetail.work_nodes_detail);
  }
};
