import Authorized, { NoMatch } from './Authorized';
import Secured from './Secured';
import check from './CheckPermissions';

Authorized.Secured = Secured;
Authorized.check = check;

export { NoMatch };

export default Authorized;
