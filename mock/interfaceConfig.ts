import { Request, Response } from 'express';

const getConfigExtract = (req: Request, res: Response) => {
  res.json({
    count: 2,
    current: 1,
    pageSize: 10,
    results: [
      {
        hostname: 'xxx',
        config: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        operation: 'Edit',
      },
      { hostname: 'yyy', config: 'yyy', operation: 'Edit' },
    ],
  });
};

// const getConfigflowExtract = (req: Request, res: Response) => {
//   res.json({
//     "count": 51,
//     "current": 1,
//     "pageSize": 10,
//     "results": [
//       {
//         "id": 51,
//         "created_at": "2024-03-08T01:30:01.868183Z",
//         "last_updated": "2024-03-08T01:32:04.454270Z",
//         "operator": "cwang14",
//         "status": "in_progress"  // in_progress -> running, error_paused OR error_terminated -> issue, done -> done
//       },
//       {
//         "id": 52,
//         "created_at": "2024-04-08T01:30:01.868183Z",
//         "last_updated": "2024-04-08T01:32:04.454270Z",
//         "operator": "ruhe",
//         "status": "running"  // in_progress -> running, error_paused OR error_terminated -> issue, done -> done
//       },
//     ]
//   });
// };

export default {
  'GET api/v1/interface_config/config_extract/': getConfigExtract,
};
